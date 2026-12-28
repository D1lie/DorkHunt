import { APIConnectionTimeoutError } from "openai"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getProviders } from "@/lib/ai/config"
import { AiError, toAiError } from "@/lib/ai/errors"
import { generateDorks } from "@/lib/ai/generate"
import { buildMessages, parseDorks, type GenerateInput } from "@/lib/ai/prompt"
import { renderDork } from "@/lib/dorks/target"
import type { Platform } from "@/lib/dorks/types"

const input: GenerateInput = { query: "swagger docs", hasTarget: true, count: 10 }
const rows = (...items: unknown[]) => JSON.stringify(items)

describe("parseDorks", () => {
  it("reads JSON wrapped in reasoning, prose and code fences", () => {
    const text = `<think>maybe [1]</think>Here you go:\n\`\`\`json\n${rows({ query: "inurl:swagger", platform: "web", category: "API", description: "Swagger pages" })}\n\`\`\``
    expect(parseDorks(text, input)).toEqual([
      { query: "inurl:swagger", platform: "web", category: "API", severity: "low", scope: "auto", description: "Swagger pages" },
    ])
  })

  it("keeps complete rows when the answer is cut off", () => {
    const text = `[{"query":"site:{domain} inurl:api","platform":"web"},{"query":"inurl:`
    expect(parseDorks(text, input).map((d) => d.query)).toEqual(["site:{domain} inurl:api"])
  })

  it("drops queries the platform cannot run", () => {
    const text = rows(
      { query: 'inurl:"broken', platform: "web" },
      { query: "madeup:thing", platform: "web" },
      { query: 5 },
      null,
      { query: "inurl:ok", platform: "web" }
    )
    expect(parseDorks(text, input).map((d) => d.query)).toEqual(["inurl:ok"])
  })

  it("closes the space after an operator, but not inside quotes", () => {
    const text = rows({ query: 'content: "DB: x" path: *.env', platform: "github" })
    expect(parseDorks(text, input).map((d) => d.query)).toEqual(['content:"DB: x" path:*.env'])
  })

  it("removes site:github.com from GitHub code searches", () => {
    const text = rows({ query: 'site:github.com "DB_PASS" path:*.env', platform: "github" })
    expect(parseDorks(text, input).map((d) => d.query)).toEqual(['"DB_PASS" path:*.env'])
  })

  it("replaces invented domains with the placeholder", () =>
    expect(parseDorks(rows({ query: "site:example.com inurl:api", platform: "web" }), input)[0]).toMatchObject({
      query: "site:{domain} inurl:api",
      scope: "template",
    }))

  it("returns no placeholders when there is no target", () =>
    expect(parseDorks(rows({ query: "site:{domain} x", platform: "web" }), { ...input, hasTarget: false })).toEqual([]))

  it("modernizes legacy GitHub syntax and removes duplicates", () => {
    const text = rows({ query: "extension:env KEY", platform: "github" }, { query: "path:*.env KEY", platform: "github" })
    expect(parseDorks(text, input).map((d) => d.query)).toEqual(["path:*.env KEY"])
  })
})

it("only describes the requested platform", () => {
  const system = buildMessages({ ...input, platform: "shodan" })[0].content
  expect(system).toContain("http.title")
  expect(system).not.toContain("inurl:")
  expect(system).not.toContain("site:")
})

describe("getProviders", () => {
  it("is empty without a key", () => expect(getProviders({})).toEqual([]))

  it("uses a different fallback model with the same key", () => {
    const [primary, fallback] = getProviders({ NVIDIA_API_KEY: "k" })
    expect(fallback.apiKey).toBe("k")
    expect(fallback.model).not.toBe(primary.model)
  })

  it("sends the thinking switch only to NVIDIA", () => {
    expect(getProviders({ AI_API_KEY: "k" })[0].extraBody).toBeDefined()
    expect(getProviders({ AI_API_KEY: "k", AI_BASE_URL: "https://other.test/v1", AI_MODEL: "m" })[0].extraBody).toBeUndefined()
  })

  it("works with only the fallback key", () => expect(getProviders({ NVIDIA_API_KEY_FALLBACK: "f" })).toHaveLength(1))

  it("never sends the primary key to another service", () =>
    expect(getProviders({ AI_API_KEY: "k", AI_FALLBACK_BASE_URL: "https://other.test/v1", AI_FALLBACK_MODEL: "m" })).toHaveLength(1))
})

describe("generateDorks", () => {
  const providers = [
    { baseURL: "a", apiKey: "a", model: "one" },
    { baseURL: "b", apiKey: "b", model: "two" },
  ]
  beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => {}))
  afterEach(() => vi.restoreAllMocks())

  it.each([404, 401, 429, 500])("falls back after a %i", async (status) => {
    const run = vi.fn().mockRejectedValueOnce({ status }).mockResolvedValueOnce(rows({ query: "inurl:ok", platform: "web" }))
    expect(await generateDorks(input, providers, run)).toHaveLength(1)
    expect(run.mock.calls[1][0].model).toBe("two")
  })

  it("reports bad output, and a missing setup", async () => {
    await expect(generateDorks(input, providers, async () => "sorry")).rejects.toMatchObject({ code: "AI_BAD_OUTPUT" })
    await expect(generateDorks(input, [])).rejects.toMatchObject({ code: "AI_NOT_CONFIGURED" })
  })
})

it("classifies provider errors by status", () => {
  expect(toAiError({ status: 410 }).code).toBe("AI_MODEL_UNAVAILABLE")
  expect(toAiError({ status: 403 }).code).toBe("AI_AUTH_FAILED")
  expect(toAiError(new Error("404 in the text only")).code).toBe("AI_UNAVAILABLE")
  expect(toAiError(new APIConnectionTimeoutError()).code).toBe("AI_TIMEOUT")
  expect(toAiError(new AiError("AI_TIMEOUT")).code).toBe("AI_TIMEOUT")
})

it.each<[Platform, string, string]>([
  ["urlscan", "page.domain:{domain} AND page.url:/admin/ OR page.url:/staging/", 'page.domain:acme.io AND (page.url:"admin" OR page.url:"staging")'],
  ["fofa", 'domain="{domain}" && title="a" || title="b"', 'domain="acme.io" && (title="a" || title="b")'],
])("keeps every alternative of a generated %s dork inside the target", (platform, query, expected) => {
  const [dork] = parseDorks(JSON.stringify([{ query, platform }]), { query: "x", platform, hasTarget: true, count: 5 })
  expect(renderDork(dork, { domain: "acme.io" })).toBe(expected)
})

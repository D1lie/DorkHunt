import { describe, expect, it } from "vitest"
import { toRss } from "@/lib/archive/feed"
import { loadArchive } from "@/lib/archive/library"
import { mergeSource } from "@/lib/archive/merge"
import { dorkKey, normalizeDork } from "@/lib/archive/normalize"
import { parseGhdb, parseLines, parseMarkdown, parseProjectDiscovery } from "@/lib/archive/parse"
import { isNew } from "@/lib/archive/recent"
import { dorkSchema } from "@/lib/dorks/validate"

const web = (text: string) => normalizeDork({ text, platform: "web" })

describe("parsers", () => {
  it("reads GHDB entries and decodes XML", () => {
    const xml = `<ghdb><entry><id>7</id><category>Files Containing Passwords</category><query>intitle:&quot;a &amp; b&quot;</query><date>2024-01-02</date></entry></ghdb>`
    expect(parseGhdb(xml)).toEqual([
      { text: 'intitle:"a & b"', platform: "web", category: "Secrets & Keys", ref: "https://www.exploit-db.com/ghdb/7", date: "2024-01-02" },
    ])
  })

  it("reads the engines it knows from ProjectDiscovery", () => {
    const json = JSON.stringify([
      { name: "airflow", vendor: "apache", engines: [{ platform: "google", queries: ["intitle:airflow"] }, { platform: "zoomeye", queries: ["x"] }] },
    ])
    expect(parseProjectDiscovery(json)).toMatchObject([
      { text: "intitle:airflow", platform: "web", description: "Hosts or pages running Airflow (Apache)." },
    ])
  })

  it("reads text lists and Markdown code blocks", () => {
    expect(parseLines("# note\n\ninurl:a\r\n", { platform: "web" }).map((d) => d.text)).toEqual(["inurl:a"])
    expect(parseMarkdown("## Logs\ntext\n```\next:log\n```\nmore", { platform: "web" })).toEqual([
      { platform: "web", description: "Logs.", text: "ext:log" },
    ])
  })
})

describe("normalizeDork", () => {
  it.each([
    ["site:example[.]com inurl:api", "site:{domain} inurl:api"],
    ["intitle: \u201cindex of\u201d", 'intitle:"index of"'],
    ["Fwd: Google Dork: inurl:swagger", "inurl:swagger"],
    ["site:*/server-status", "inurl:/server-status"],
    ['site:github.com "COMPANY_NAME"', 'site:github.com "{keyword}"'],
  ])("cleans %s", (input, expected) => expect(web(input)?.query).toBe(expected))

  it.each(["Google Dork", "Powered by Something 1.0", 'intitle:"broken', "cache:acme.io", "site:some-shop.com inurl:admin"])(
    "rejects %s",
    (input) => expect(web(input)).toBeNull()
  )

  it.each(['filetype:xls "credit card"', 'intitle:"live view" inurl:axis', "filetype:pdf passport"])("rejects private people: %s", (input) =>
    expect(web(input)).toBeNull()
  )
})

describe("mergeSource", () => {
  const raw = (n: number, prefix = "x") => Array.from({ length: n }, (_, i) => ({ text: `inurl:${prefix}page${i}`, platform: "web" as const }))
  const first = mergeSource([], raw(10), new Set(), "2026-01-01").dorks

  it("dates only what later updates find", () => {
    expect(first.every((dork) => dork.added === undefined)).toBe(true)
    const { dorks, added } = mergeSource(first, raw(12), new Set(), "2026-01-02")
    expect(added).toBe(2)
    expect(dorks.slice(10).map((dork) => dork.added)).toEqual(["2026-01-02", "2026-01-02"])
  })

  it("keeps dorks the source removed, and skips ones other lists have", () => {
    expect(mergeSource(first, raw(6), new Set(), "2026-01-02").dorks).toHaveLength(10)
    expect(mergeSource([], raw(2), new Set(["web:inurl:xpage0"]), "2026-01-02").added).toBe(1)
  })

  it("refuses a source that looks broken", () => {
    expect(() => mergeSource(first, [], new Set(), "2026-01-02")).toThrow("usable")
    expect(() => mergeSource(first, raw(2000), new Set(), "2026-01-02")).toThrow("suspicious")
  })
})

describe("the archive", () => {
  const { dorks } = loadArchive()

  it("has only valid dorks", () => {
    const invalid = dorks.filter((entry) => {
      const { query, platform, category, severity, scope, description } = entry
      return !dorkSchema.safeParse({ query, platform, category, severity, scope, description }).success
    })
    expect(invalid).toEqual([])
  })

  it("links only to https pages and uses real dates", () => {
    expect(dorks.filter(({ ref }) => ref && !ref.startsWith("https://"))).toEqual([])
    expect(dorks.filter(({ date, added }) => [date, added].some((day) => day && Number.isNaN(Date.parse(day))))).toEqual([])
  })

  it("includes the curated library and repeats nothing", () => {
    const keys = dorks.map(dorkKey)
    expect(dorks.some(({ origin }) => origin === "curated")).toBe(true)
    expect(keys.length - new Set(keys).size).toBe(0)
  })
})

it("writes RSS for new dorks only, with safe XML", () => {
  const base = { platform: "web", category: "API", severity: "low", scope: "auto", origin: "ghdb" } as const
  const rss = toRss([{ ...base, query: 'intitle:"<a&b>"', added: "2026-01-02" }, { ...base, query: "old" }], "https://site.test")
  expect(rss.match(/<item>/g)).toHaveLength(1)
  expect(rss).toContain("<title>intitle:&quot;&lt;a&amp;b&gt;&quot;</title>")
})

it("counts a dork as new for a month", () => {
  const now = Date.parse("2026-02-01")
  expect(isNew("2026-01-20", now)).toBe(true)
  expect(isNew("2025-12-01", now)).toBe(false)
  expect(isNew(undefined, now)).toBe(false)
})

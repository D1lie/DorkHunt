import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { dorkFromText } from "@/lib/dorks/classify"
import { getSearchLink } from "@/lib/dorks/platforms"
import { MAX_EXCLUSIONS, parseTarget, renderDork } from "@/lib/dorks/target"
import type { Platform } from "@/lib/dorks/types"
import { lintDork } from "@/lib/dorks/validate"
import { parsePrograms } from "@/lib/programs/parse"
import { parseHosts, scopeStatus, searchPrograms, type ProgramData } from "@/lib/programs/scope"

describe("scope entries", () => {
  it.each([
    ["https://App.Acme.com/login", ["app.acme.com"]],
    ["*.acme.com", ["*.acme.com"]],
    ["https://*.acme.com/*", ["*.acme.com"]],
    ["acme.com,*.acme.io", ["acme.com", "*.acme.io"]],
    ["All domains from [*.]acme.com", []],
    ["███████", []],
    ["10.0.0.0/8", []],
    ["https://play.google.com/store/apps/details?id=x", []],
  ])("reads %s", (entry, hosts) => expect(parseHosts(entry)).toEqual(hosts))

  it("does not leave out a whole host because of one page", () => {
    expect(parseHosts("https://acme.com/blog", { wholeHost: true })).toEqual([])
    expect(parseHosts("https://blog.acme.com/", { wholeHost: true })).toEqual(["blog.acme.com"])
  })
})

describe("programs", () => {
  const json = JSON.stringify([
    {
      name: "Acme",
      url: "https://hackerone.com/acme",
      offers_bounties: true,
      submission_state: "open",
      targets: {
        in_scope: [
          { asset_identifier: "shop.acme.com" },
          { asset_identifier: "*.acme.com" },
          { asset_identifier: "https://github.com/acme-corp/api" },
          { asset_identifier: "acme.io" },
        ],
        out_of_scope: [{ asset_identifier: "blog.acme.com" }, { asset_identifier: "other.net" }],
      },
    },
    { name: "Closed", url: "https://hackerone.com/closed", submission_state: "paused", targets: { in_scope: [{ asset_identifier: "x.com" }] } },
  ])
  const [acme, ...rest] = parsePrograms("hackerone", json)

  it("keeps open programs, with wildcards first and nothing listed twice", () => {
    expect(rest).toEqual([])
    expect(acme).toMatchObject({ bounty: true, org: "acme-corp", targets: ["*.acme.com", "acme.io"], out: ["blog.acme.com"] })
  })

  it("tells whether a domain is in scope", () => {
    expect(scopeStatus(acme, "api.acme.com")).toBe("in")
    expect(scopeStatus(acme, "blog.acme.com")).toBe("out")
    expect(scopeStatus(acme, "api.acme.io")).toBe("unlisted")
    expect(scopeStatus(acme, "notacme.com")).toBe("unlisted")
  })

  it("finds a program by name or host", () => {
    expect(searchPrograms([acme], "acm")).toHaveLength(1)
    expect(searchPrograms([acme], "acme.io")).toHaveLength(1)
    expect(searchPrograms([acme], "a")).toEqual([])
  })
})

describe("exclusions", () => {
  const target = parseTarget("acme.io", "", ["blog.acme.io", "*.dev.acme.io", "acme.io", "evil.com", "notacme.io"])
  const render = (text: string, platform: Platform) => renderDork(dorkFromText(text, { platform }), target)

  it("keeps only hosts inside the target", () => expect(target?.exclude).toEqual(["blog.acme.io", "*.dev.acme.io"]))

  it.each<[Platform, string, string]>([
    ["web", "inurl:admin", "site:acme.io inurl:admin -site:blog.acme.io -site:dev.acme.io"],
    ["shodan", "port:21", "hostname:acme.io port:21 -hostname:blog.acme.io -hostname:dev.acme.io"],
    ["fofa", 'title="x"', 'domain="acme.io" && title="x" && host!="blog.acme.io" && host!="dev.acme.io"'],
    ["urlscan", "page.url:api", "page.domain:acme.io AND page.url:api AND NOT page.domain:blog.acme.io AND NOT page.domain:dev.acme.io"],
    ["github", "db_password", '"acme.io" db_password'],
  ])("leaves them out on %s", (platform, text, expected) => {
    expect(render(text, platform)).toBe(expected)
    expect(lintDork(expected, platform)).toEqual([])
  })

  it("covers every alternative", () =>
    expect(render("site:{domain} OR site:*.{domain}", "web")).toBe(
      "(site:acme.io OR site:*.acme.io) -site:blog.acme.io -site:dev.acme.io"
    ))

  it("does not touch a search of another site", () =>
    expect(render('site:pastebin.com "x"', "web")).toBe('site:pastebin.com "x" "acme.io"'))

  it("limits how many it adds", () => {
    const many = Array.from({ length: 40 }, (_, i) => `h${i}.acme.io`)
    expect(parseTarget("acme.io", "", many)?.exclude).toHaveLength(MAX_EXCLUSIONS)
  })
})

describe("urlscan", () => {
  it("is detected, scoped and linked", () => {
    const dork = dorkFromText("page.url:(token OR jwt)")
    expect(dork.platform).toBe("urlscan")
    expect(renderDork(dork, { domain: "acme.io" })).toBe("page.domain:acme.io AND page.url:(token OR jwt)")
    expect(getSearchLink("page.url:api", "urlscan", "google").url).toBe("https://urlscan.io/search/#page.url%3Aapi")
  })
})

it("has usable program data", () => {
  const { updated, programs } = JSON.parse(readFileSync("data/programs/programs.json", "utf8")) as ProgramData
  expect(Number.isNaN(Date.parse(updated))).toBe(false)
  expect(programs.length).toBeGreaterThan(300)
  expect(new Set(programs.map(({ url }) => url)).size).toBe(programs.length)
  const broken = programs.filter(
    ({ url, targets }) => !url.startsWith("https://") || targets.some((host) => parseTarget(host) === null)
  )
  expect(broken).toEqual([])
})

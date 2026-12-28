import { describe, expect, it } from "vitest"
import { dorkFromText, guessCategory, modernizeGithubQuery } from "@/lib/dorks/classify"
import { toJson, toTxt } from "@/lib/dorks/export"
import { filterItems, mergeItems, toItem } from "@/lib/dorks/items"
import { getSearchLink, translateForEngine } from "@/lib/dorks/platforms"
import { brandKeyword, needsTarget, normalizeTargetDomain, parseTarget, renderDork } from "@/lib/dorks/target"
import { lintDork } from "@/lib/dorks/validate"

const acme = { domain: "acme.io" }
const render = (text: string, target = acme as { domain: string; org?: string }) => renderDork(dorkFromText(text), target)

describe("target input", () => {
  it.each([
    ["https://Shop.Acme.io/login?x=1", "shop.acme.io"],
    ["*.acme.io", "acme.io"],
    ["user@acme.io:8443/", "acme.io"],
    ["acme.io.", "acme.io"],
    ["  acme.io  ", "acme.io"],
  ])("normalizes %s", (input, expected) => expect(normalizeTargetDomain(input)).toBe(expected))

  it("rejects anything that is not a domain", () => {
    for (const bad of ["", "acme", "acme.", "ac me.io", 'acme.io" OR site:x.com', "-acme.io"]) expect(parseTarget(bad)).toBeNull()
  })

  it("accepts punycode domains", () => expect(parseTarget("xn--bcher-kva.xn--p1ai")).not.toBeNull())

  it("ignores an invalid GitHub organization", () => {
    expect(parseTarget("acme.io", "acme corp")).toEqual(acme)
    expect(parseTarget("acme.io", "@acme-corp")).toEqual({ domain: "acme.io", org: "acme-corp" })
  })

  it("finds the brand keyword", () => {
    expect(brandKeyword("shop.acme.com")).toBe("acme")
    expect(brandKeyword("acme.co.uk")).toBe("acme")
    expect(brandKeyword("co.uk")).toBe("co")
  })
})

describe("scoping", () => {
  it("adds site: to plain web dorks", () => expect(render("inurl:admin")).toBe("site:acme.io inurl:admin"))

  it("groups alternatives so the scope covers all of them", () =>
    expect(render('intitle:"a" OR intitle:"b"')).toBe('site:acme.io (intitle:"a" OR intitle:"b")'))

  it("does not add brackets around alternatives that already have them", () => {
    expect(render("filetype:sql (a OR (b OR c))")).toBe("site:acme.io filetype:sql (a OR (b OR c))")
    expect(render("path:/(^|\\/)\\.env$/ KEY")).toBe('"acme.io" path:/(^|\\/)\\.env$/ KEY')
    expect(render("(a OR b) OR c")).toBe("site:acme.io ((a OR b) OR c)")
  })

  it("does not treat OR inside quotes as an operator", () =>
    expect(render('intext:"this OR that"')).toBe('site:acme.io intext:"this OR that"'))

  it("keeps third-party sites and adds the domain as a term", () =>
    expect(render('site:pastebin.com "credentials"')).toBe('site:pastebin.com "credentials" "acme.io"'))

  it("still scopes a dork that only excludes sites", () =>
    expect(render('"powered by bugcrowd" -site:bugcrowd.com')).toBe('site:acme.io "powered by bugcrowd" -site:bugcrowd.com'))

  it("never rewrites a site: the user chose", () => expect(render("site:other.com inurl:x")).toBe("site:other.com inurl:x"))

  it("scopes GitHub by organization, or by domain without one", () => {
    expect(render("db_password")).toBe('"acme.io" db_password')
    expect(render("db_password", { ...acme, org: "acme" })).toBe("org:acme db_password")
  })

  it("scopes Shodan by hostname", () => expect(render("port:9200 product:elastic")).toBe("hostname:acme.io port:9200 product:elastic"))

  it("fills every placeholder", () =>
    expect(render('site:{domain} "{keyword}" OR site:*.{domain}')).toBe('site:acme.io "acme" OR site:*.acme.io'))

  it("needs a target only when there is a placeholder to fill", () => {
    expect(needsTarget({ query: "site:{domain}" }, null)).toBe(true)
    expect(needsTarget({ query: "site:{domain}" }, acme)).toBe(false)
    expect(needsTarget({ query: "inurl:admin" }, null)).toBe(false)
  })
})

describe("platforms", () => {
  it("opens each dork on its own platform", () => {
    expect(getSearchLink("port:21", "shodan", "bing").url).toBe("https://www.shodan.io/search?query=port%3A21")
    expect(getSearchLink("path:*.env", "github", "bing").url).toBe("https://github.com/search?type=code&q=path%3A*.env")
    expect(getSearchLink("a&b", "web", "google").url).toBe("https://www.google.com/search?q=a%26b")
  })

  it("translates operators but not quoted text", () => {
    expect(translateForEngine('(intext:a OR -intext:b) "intext:c"', "bing").query).toBe('(inbody:a OR -inbody:b) "intext:c"')
    expect(translateForEngine("ext:pdf", "duckduckgo").query).toBe("filetype:pdf")
  })

  it("reports operators the engine does not document", () => {
    expect(translateForEngine("inurl:admin", "brave").unsupported).toEqual(["inurl"])
    expect(translateForEngine('"inurl:admin"', "brave").unsupported).toEqual([])
    expect(translateForEngine("inurl:admin", "google").unsupported).toEqual([])
  })
})

describe("classification", () => {
  it.each([
    ["inurl:admin", "web"],
    ["filename:.env", "github"],
    ["db_password", "github"],
    ["port:21", "shodan"],
    ['http.title:"x"', "shodan"],
    ["responsible disclosure", "web"],
  ])("detects the platform of %s", (text, platform) => expect(dorkFromText(text).platform).toBe(platform))

  it("converts legacy GitHub syntax", () => {
    expect(modernizeGithubQuery("filename:.npmrc _auth")).toBe("path:/(^|\\/)\\.npmrc$/ _auth")
    expect(modernizeGithubQuery("filename:id_rsa")).toBe("path:/(^|\\/)\\.?id_rsa$/")
    expect(modernizeGithubQuery("extension:pem -language:java")).toBe("path:*.pem NOT language:java")
  })

  it("assigns useful categories", () => {
    expect(guessCategory("inurl:.php?id=", "web")).toBe("Injection Points")
    expect(guessCategory("aws_secret_access_key", "github")).toBe("Cloud Infrastructure")
    expect(guessCategory("inurl:swagger", "web")).toBe("API")
  })
})

describe("linting", () => {
  it.each([
    ['inurl:"admin', "web"],
    ["(inurl:a", "web"],
    ["inurl: admin", "web"],
    ["filename:.env", "github"],
    ["inurl:admin", "shodan"],
    ["intext:”a”", "web"],
    ["site:{target}", "web"],
    ["", "web"],
  ] as const)("rejects %s", (query, platform) => expect(lintDork(query, platform)).not.toEqual([]))

  it("accepts colons inside quotes and regular expressions", () => {
    expect(lintDork('"foo: bar"', "web")).toEqual([])
    expect(lintDork("path:/(^|\\/)\\.env$/ KEY", "github")).toEqual([])
  })
})

describe("lists and exports", () => {
  const items = ["inurl:admin", "db_password", "site:{domain} ext:env"].map((t) => toItem(dorkFromText(t), "curated"))

  it("merges without duplicates and keeps the first copy", () => {
    const merged = mergeItems(items, [toItem(dorkFromText("inurl:admin"), "saved")])
    expect(merged).toEqual(items)
  })

  it("filters by platform, category and text", () => {
    expect(filterItems(items, { text: "", platform: "github", category: null })).toEqual([items[1]])
    expect(filterItems(items, { text: "ADMIN", platform: "all", category: "Admin & Login" })).toEqual([items[0]])
  })

  it("exports scoped queries with metadata", () => {
    expect(toTxt(items, acme)).toBe('site:acme.io inurl:admin\n"acme.io" db_password\nsite:acme.io ext:env')
    const rows = JSON.parse(toJson(items, null, "google"))
    expect(rows[2]).toMatchObject({ dork: "site:{domain} ext:env", platform: "web", url: null })
    expect(rows[0].url).toContain("google.com")
  })
})

describe("FOFA", () => {
  it("scopes with domain= and brackets alternatives", () => {
    expect(render('title="Jenkins"')).toBe('domain="acme.io" && title="Jenkins"')
    expect(render('title="a" || body="b"')).toBe('domain="acme.io" && (title="a" || body="b")')
  })

  it("opens the query as base64, including non-Latin text", () => {
    const url = getSearchLink('title="网络"', "fofa", "google").url
    const encoded = new URL(url).searchParams.get("qbase64") ?? ""
    expect(Buffer.from(encoded, "base64").toString("utf8")).toBe('title="网络"')
  })

  it("rejects unknown fields and empty values", () => {
    expect(lintDork('title="x" && port="80"', "fofa")).toEqual([])
    expect(lintDork('nope="x"', "fofa")).toHaveLength(1)
    expect(lintDork("title=", "fofa")).toHaveLength(1)
  })
})

it("filters by every word in any order", () => {
  const items = [toItem(dorkFromText('intitle:"login" inurl:jenkins'), "curated")]
  const filter = { platform: "all", category: null } as const
  expect(filterItems(items, { ...filter, text: "Jenkins login" })).toHaveLength(1)
  expect(filterItems(items, { ...filter, text: "jenkins grafana" })).toHaveLength(0)
})

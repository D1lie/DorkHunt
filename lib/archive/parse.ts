import type { Category, Platform } from "@/lib/dorks/types"
import type { RawDork } from "./types"

const decodeXml = (text: string) =>
  text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")

const GHDB_CATEGORIES: Record<string, Category> = {
  "Error Messages": "Error Messages",
  "Files Containing Passwords": "Secrets & Keys",
  "Network or Vulnerability Data": "Exposed Services",
  "Pages Containing Login Portals": "Admin & Login",
  "Sensitive Directories": "Open Directories",
  "Various Online Devices": "Network Devices",
  "Vulnerable Servers": "Exposed Services",
  "Web Server Detection": "Exposed Services",
}

/** The GHDB dump. Its descriptions stay at the source, which every entry links to. */
export function parseGhdb(xml: string): RawDork[] {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(([, entry]) => {
    const field = (name: string) => decodeXml(entry.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1] ?? "").trim()
    const id = field("id")
    const category = field("category")
    if (!/^\d+$/.test(id) || category === "Sensitive Online Shopping Info") return []
    const date = field("date")
    return [
      {
        text: field("query"),
        platform: "web" as const,
        category: GHDB_CATEGORIES[category],
        ref: `https://www.exploit-db.com/ghdb/${id}`,
        date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined,
      },
    ]
  })
}

const PD_PLATFORMS: Record<string, Platform> = { google: "web", shodan: "shodan", fofa: "fofa" }
const titleCase = (text: string) => text.replace(/[_-]+/g, " ").replace(/\b[a-z]/g, (letter) => letter.toUpperCase())

/** QUERIES.json from ProjectDiscovery: one record per product, with queries for several engines. */
export function parseProjectDiscovery(json: string): RawDork[] {
  const products = JSON.parse(json) as { name?: string; vendor?: string; engines?: { platform: string; queries: string[] }[] }[]
  return products.flatMap(({ name = "", vendor = "", engines = [] }) => {
    const product = titleCase(name)
    const maker = titleCase(vendor)
    const label = !maker || product.toLowerCase().includes(maker.toLowerCase()) ? product : `${product} (${maker})`
    return engines.flatMap(({ platform, queries }) =>
      PD_PLATFORMS[platform]
        ? queries.map((text) => ({
            text,
            platform: PD_PLATFORMS[platform],
            fallbackCategory: "CMS & Products" as const,
            description: label ? `Hosts or pages running ${label}.` : undefined,
          }))
        : []
    )
  })
}

/** A text file with one dork per line and # comments. */
export function parseLines(text: string, extra: Omit<RawDork, "text">): RawDork[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => ({ ...extra, text: line }))
}

/** The dorks inside a Markdown file's fenced code blocks. The heading above becomes the description. */
export function parseMarkdown(text: string, extra: Omit<RawDork, "text">): RawDork[] {
  const dorks: RawDork[] = []
  let fenced = false
  let heading = ""
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith("```")) fenced = !fenced
    else if (fenced) dorks.push(...parseLines(line, { ...extra, description: heading ? `${heading}.` : undefined }))
    else if (/^#{2,}\s/.test(line)) heading = line.replace(/^#+\s*/, "").replace(/<!--.*?-->|[*`]/g, "").replace(/^\W+/, "").trim()
  }
  return dorks
}

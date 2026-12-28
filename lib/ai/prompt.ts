import { closeOperators, dorkFromText } from "@/lib/dorks/classify"
import { CATEGORY_GUIDES } from "@/lib/dorks/categories"
import { dorkId } from "@/lib/dorks/items"
import { lintDork } from "@/lib/dorks/validate"
import { CATEGORIES, PLATFORMS, type Category, type Dork, type Platform } from "@/lib/dorks/types"

const SYNTAX: Record<Platform, string> = {
  web: 'web (Google): site: inurl: intitle: intext: filetype: ext: "exact phrase" -exclude OR (grouping)',
  github: "github (GitHub code search): path:*.env path:config/ language:yaml \"exact phrase\" NOT OR /regex/. Never use filename: or extension:, they no longer exist.",
  shodan: 'shodan: port: product: org: ssl:"" http.title:"" http.html:"" http.component:"" -exclude. Shodan has no OR.',
  fofa: 'fofa: title="" body="" header="" app="" icon_hash="" port="" protocol="" country="", joined with && and ||, != to exclude',
  urlscan: 'urlscan (urlscan.io scans): page.url:word page.title:"" page.status:500 page.mimeType:"" filename:"" date:>now-30d, joined with AND, OR, AND NOT, (grouping). No wildcards or /regex/.',
}

const TARGET_RULES: Record<Platform, string> = {
  web: "Start web dorks with site:{domain}, or put \"{domain}\" in quotes when searching another site.",
  github: "Do not add a domain, org: or site: to github dorks, the app adds the target.",
  shodan: "Start shodan dorks with hostname:{domain}.",
  fofa: 'Start fofa dorks with domain="{domain}" &&.',
  urlscan: "Start urlscan dorks with page.domain:{domain} AND.",
}

export interface GenerateInput {
  query: string
  /** Limits generation to one platform. */
  platform?: Platform
  hasTarget: boolean
  count: number
}

export function buildMessages({ query, platform, hasTarget, count }: GenerateInput) {
  const platforms = platform ? [platform] : [...PLATFORMS]
  const system = [
    "You write search queries (dorks) for authorized security research and bug bounty reconnaissance.",
    "Syntax per platform:",
    ...platforms.map((name) => `- ${SYNTAX[name]}`),
    `Categories: ${CATEGORIES.join(", ")}.`,
    hasTarget
      ? `A target is set. ${platforms.map((name) => TARGET_RULES[name]).join(" ")} Never invent a domain.`
      : "No target is set. Do not add a domain or a placeholder.",
    'Answer with only a JSON array: [{"query": "...", "platform": "...", "category": "...", "description": "what it finds, under 15 words"}]',
  ].join("\n")
  const user = `Write ${count} varied dorks${platform ? ` for ${platform}` : ""} that find: ${query}`
  return [
    { role: "system" as const, content: system },
    { role: "user" as const, content: user },
  ]
}

function parseArray(text: string): unknown[] {
  try {
    const parsed: unknown = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    // The array may be cut off or have one bad row, so keep the rows that do parse.
    return [...text.matchAll(/\{(?:[^{}"]|"(?:\\.|[^"\\])*")*\}/g)].flatMap(([row]) => {
      try {
        return [JSON.parse(row) as unknown]
      } catch {
        return []
      }
    })
  }
}

/**
 * Removes the target a model put in front of a dork, so that the app adds it with brackets.
 * In `domain="x" && a || b` the last part would search far outside the target.
 */
function unscope(query: string, platform?: Platform): string {
  if (platform === "fofa") return query.replace(/^\s*domain="\{domain\}"\s*&&\s*/i, "")
  if (platform !== "urlscan") return query
  return query
    .replace(/^\s*page\.domain:"?\{domain\}"?\s+AND\s+(?!NOT\b)/i, "")
    // Slashes mean a regular expression, which free accounts cannot use.
    .replace(/:\/([\w.-]+)\/(?=[\s)]|$)/g, ':"$1"')
}

/** Turns model output into dorks, dropping everything the platform could not run. */
export function parseDorks(text: string, input: GenerateInput): Dork[] {
  const answer = text.replace(/<think>[\s\S]*?(<\/think>|$)/g, "")
  const dorks = new Map<string, Dork>()

  for (const row of parseArray(answer)) {
    if (typeof row !== "object" || row === null) continue
    const { query, platform, category, description } = row as Record<string, unknown>
    if (typeof query !== "string" || query.length > 300) continue

    const isGithub = (input.platform ?? platform) === "github"
    const cleaned = closeOperators(isGithub ? query.replace(/^\s*site:github\.com\s+/i, "") : query)
    const chosen = input.platform ?? PLATFORMS.find((name) => name === platform)
    const dork = dorkFromText(unscope(cleaned.replace(/\b(?:example|target)\.com\b/gi, "{domain}"), chosen), {
      platform: chosen,
      category: CATEGORIES.find((name) => name === category) as Category | undefined,
      description: typeof description === "string" && description.trim() ? description.trim().slice(0, 200) : undefined,
    })
    if (!input.hasTarget && dork.scope === "template") continue
    if (lintDork(dork.query, dork.platform).length > 0) continue
    dork.severity = CATEGORY_GUIDES[dork.category].severity
    dorks.set(dorkId(dork), dork)
  }
  return [...dorks.values()].slice(0, input.count)
}

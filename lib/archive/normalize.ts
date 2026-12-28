import { closeOperators, dorkFromText } from "@/lib/dorks/classify"
import { CATEGORY_GUIDES } from "@/lib/dorks/categories"
import { stripLiterals } from "@/lib/dorks/target"
import type { Platform } from "@/lib/dorks/types"
import { dorkSchema } from "@/lib/dorks/validate"
import type { ArchiveDork, RawDork } from "./types"

const WEB_OPERATOR = /(^|[\s(+\-|])(inurl|intitle|intext|filetype|ext|inanchor|allin[a-z]+):/i

/**
 * Dorks aimed at people instead of organizations: payment cards, identity documents, medical records and
 * private cameras. No bug bounty program puts these in scope.
 */
const PERSONAL =
  /credit.?card|\bcvv2?\b|\bvisa\b|mastercard|\bssn\b|social.?security|passport|aadha+r|\bresumes?\b|curriculum|\bcv\b|webcam|web cam|netcam|viewerframe|live.?(view|cam|feed|image)|\bcameras?\b|\bcctv\b|\bnanny|baby|medical|patients?\b|\bporn|\bnude|\bsex\b|whatsapp|\bdob\b|date of birth/i

function clean(text: string, platform: Platform): string {
  let query = text
    .replace(/[\u201c\u201d\u201e\u2033]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\[\.\]/g, ".")
    .replace(/\s+/g, " ")
    .trim()
  if (platform === "shodan") {
    query = query
      .replace(/\s+&&\s+/g, " ")
      .replace(/(^|\s)html:/gi, "$1http.html:")
      .replace(/(^|\s)title:/gi, "$1http.title:")
  }
  if (platform === "web") {
    query = query
      .replace(/^((fwd?|re|google dorks?|dorks?|search|title|description|query)\s*[:=-]\s*)+/i, "")
      .replace(/\s+-\s+(files|pages|sensitive|various|web server|vulnerable|network|error)\s[a-z ]+$/i, "")
      // A wildcard host never worked with a path, and it stops the target from being applied.
      .replace(/(^|\s)site:\*\/+(\S+)/gi, "$1inurl:/$2")
  }
  return closeOperators(query)
    .replace(/\b(?:example|target|yourtarget|domain)\.(?:com|tld)\b/gi, "{domain}")
    .replace(/\bCOMPANY_NAME\b/g, "{keyword}")
}

/** True when the only thing a web dork can do is search one specific company's site. */
function targetsOneSite(query: string): boolean {
  const sites = [...stripLiterals(query).matchAll(/(?:^|[\s(|])site:([^\s)|]+)/gi)].map(([, site]) => site.toLowerCase())
  // Wildcards, bare suffixes (site:gov.in) and placeholders are not one company.
  return sites.some((site) => !/[*{]/.test(site) && /[a-z0-9-]\.[a-z]/.test(site) && !/^\.?(gov|edu|ac|mil|co|com|org|net)\.[a-z]{2}$/.test(site))
}

/** Cleans one imported dork, or returns null when it would not be useful here. */
export function normalizeDork(raw: RawDork): ArchiveDork | null {
  const text = clean(raw.text, raw.platform)
  if (text.length < 6 || text.length > 300) return null
  if (raw.platform === "web" && !WEB_OPERATOR.test(stripLiterals(text)) && !/"[^"]{4,}"/.test(text)) return null
  if (PERSONAL.test(text)) return null

  const dork = dorkFromText(text, {
    platform: raw.platform,
    category: raw.category,
    description: raw.description?.slice(0, 200),
    ...(raw.global && !/\{\w+\}/.test(text) ? { scope: "global" as const } : {}),
  })
  if (dork.category === "Other" && raw.fallbackCategory) {
    dork.category = raw.fallbackCategory
    dork.severity = CATEGORY_GUIDES[dork.category].severity
  }
  if (dork.platform === "web" && dork.scope === "global" && targetsOneSite(dork.query)) return null
  if (!dorkSchema.safeParse(dork).success) return null
  return { ...dork, ...(raw.ref && { ref: raw.ref }), ...(raw.date && { date: raw.date }) }
}

/** The same dork written with other spacing or capitals counts as a duplicate. */
export function dorkKey({ platform, query }: Pick<ArchiveDork, "platform" | "query">): string {
  return `${platform}:${query.toLowerCase().replace(/\s+/g, " ").trim()}`
}

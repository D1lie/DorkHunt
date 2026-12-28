import { stripLiterals } from "./target"
import type { Platform } from "./types"

export const PLATFORM_LABELS: Record<Platform, string> = {
  web: "Web search",
  github: "GitHub code",
  shodan: "Shodan",
  fofa: "FOFA",
  urlscan: "urlscan.io",
}

export const WEB_ENGINES = ["google", "bing", "duckduckgo", "brave"] as const
export type WebEngine = (typeof WEB_ENGINES)[number]

interface EngineConfig {
  label: string
  url: string
  /** Operators this engine spells differently. */
  rename: Record<string, string>
  /** Operators missing from the engine's documentation, so results may ignore them. */
  unsupported: string[]
}

// Sources: Bing "Advanced search keywords", DuckDuckGo "Search syntax" and Brave "Search operators" help pages.
export const ENGINES: Record<WebEngine, EngineConfig> = {
  google: { label: "Google", url: "https://www.google.com/search?q=", rename: {}, unsupported: [] },
  bing: {
    label: "Bing",
    url: "https://www.bing.com/search?q=",
    rename: { intext: "inbody" },
    unsupported: ["inurl"],
  },
  duckduckgo: {
    label: "DuckDuckGo",
    url: "https://duckduckgo.com/?q=",
    rename: { ext: "filetype" },
    unsupported: ["intext", "inanchor"],
  },
  brave: {
    label: "Brave",
    url: "https://search.brave.com/search?q=",
    rename: { intext: "inbody" },
    unsupported: ["inurl", "inanchor"],
  },
}

export function isWebEngine(value: unknown): value is WebEngine {
  return WEB_ENGINES.includes(value as WebEngine)
}

/** Rewrites Google-style operators for another engine, leaving quoted text alone. */
export function translateForEngine(query: string, engine: WebEngine): { query: string; unsupported: string[] } {
  const { rename, unsupported } = ENGINES[engine]
  const translated = query
    .split(/("[^"]*")/)
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part.replace(/(^|[\s(+\-|])([a-z]+):/gi, (match, before: string, op: string) => {
            const replacement = rename[op.toLowerCase()]
            return replacement ? `${before}${replacement}:` : match
          })
    )
    .join("")
  const structure = stripLiterals(query).toLowerCase()
  return {
    query: translated,
    unsupported: unsupported.filter((op) => new RegExp(`(^|[\\s(+\\-|])${op}:`).test(structure)),
  }
}

export interface SearchLink {
  url: string
  label: string
  unsupported: string[]
}

/** btoa only accepts Latin-1, so the text is encoded to UTF-8 bytes first. */
function toBase64(text: string): string {
  return btoa(String.fromCharCode(...new TextEncoder().encode(text)))
}

/** The page that runs an already rendered query. */
export function getSearchLink(query: string, platform: Platform, engine: WebEngine): SearchLink {
  if (platform === "github") {
    return {
      url: `https://github.com/search?type=code&q=${encodeURIComponent(query)}`,
      label: "GitHub",
      unsupported: [],
    }
  }
  if (platform === "shodan") {
    return {
      url: `https://www.shodan.io/search?query=${encodeURIComponent(query)}`,
      label: "Shodan",
      unsupported: [],
    }
  }
  if (platform === "fofa") {
    return {
      url: `https://en.fofa.info/result?qbase64=${encodeURIComponent(toBase64(query))}`,
      label: "FOFA",
      unsupported: [],
    }
  }
  if (platform === "urlscan") {
    return { url: `https://urlscan.io/search/#${encodeURIComponent(query)}`, label: "urlscan.io", unsupported: [] }
  }
  const translated = translateForEngine(query, engine)
  return {
    url: ENGINES[engine].url + encodeURIComponent(translated.query),
    label: ENGINES[engine].label,
    unsupported: translated.unsupported,
  }
}

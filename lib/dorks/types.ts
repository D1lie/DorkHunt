export const PLATFORMS = ["web", "github", "shodan", "fofa", "urlscan"] as const
export type Platform = (typeof PLATFORMS)[number]

export const SEVERITIES = ["high", "medium", "low", "info"] as const
export type Severity = (typeof SEVERITIES)[number]

export const CATEGORIES = [
  "Secrets & Keys",
  "Config Files",
  "Cloud Infrastructure",
  "CI/CD & DevOps",
  "Third-Party Services",
  "Database & Backups",
  "Log Files",
  "Documents & PII",
  "Open Directories",
  "Admin & Login",
  "API",
  "Injection Points",
  "Error Messages",
  "Exposed Services",
  "Network Devices",
  "CMS & Products",
  "Program Discovery",
  "Other",
] as const
export type Category = (typeof CATEGORIES)[number]

/**
 * How a target is applied to a dork.
 *
 * - `template`: the query has placeholders ({domain}, {org}, {keyword}) and needs a target to run.
 * - `auto`:     the platform's own scoping is added (site:, "domain", hostname:, domain= or page.domain:).
 * - `mention`:  the query searches a third-party site, so the domain is added as a search term.
 * - `global`:   the query is never changed.
 */
export const SCOPES = ["template", "auto", "mention", "global"] as const
export type Scope = (typeof SCOPES)[number]

export type DorkSource = "curated" | "generated" | "saved"

/** One entry in data/dorks/*.json. */
export interface Dork {
  query: string
  platform: Platform
  category: Category
  severity: Severity
  scope: Scope
  /** What this query finds. Falls back to the category guide when absent. */
  description?: string
}

export interface DorkItem extends Dork {
  /** Stable key: the same query on the same platform is the same dork. */
  id: string
  source: DorkSource
  /** Archive entries only: the collection it came from, see lib/archive/sources.ts. */
  origin?: string
  ref?: string
  date?: string
  added?: string
}

export interface Target {
  domain: string
  /** GitHub organization, used for {org} and to scope GitHub searches. */
  org?: string
  /** Out-of-scope hosts under `domain`, left out of the results. A leading *. is allowed. */
  exclude?: string[]
}

import type { Dork, Platform, Target } from "./types"

const DOMAIN = /^([a-z0-9]+(-+[a-z0-9]+)*\.)+[a-z][a-z0-9-]*[a-z0-9]$/
const GITHUB_ORG = /^[a-z0-9]+(-[a-z0-9]+)*$/i
const PLACEHOLDER = /\{(domain|org|keyword)\}/g

// Second-level labels that belong to the public suffix, as in example.co.uk.
const SECOND_LEVEL = new Set(["ac", "co", "com", "edu", "go", "gob", "gov", "gouv", "ne", "net", "or", "org"])

/** Accepts a domain, wildcard or full URL and returns the bare lowercase host. */
export function normalizeTargetDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/^.*@/, "")
    .replace(/:\d+$/, "")
    .replace(/^(\*\.)+/, "")
    .replace(/\.$/, "")
}

export function isValidDomain(domain: string): boolean {
  return domain.length <= 253 && DOMAIN.test(domain)
}

export function isValidOrg(org: string): boolean {
  return org.length <= 39 && GITHUB_ORG.test(org)
}

/** Google reads only the first 32 words of a query, so a long list would push the dork itself out. */
export const MAX_EXCLUSIONS = 12

/** The hosts from a list of exclusions that are inside the target domain. */
export function hostsInside(domain: string, hosts: string[]): string[] {
  const inside = hosts
    .map((host) => ({ wildcard: /^\s*\*\./.test(host), name: normalizeTargetDomain(host) }))
    .filter(({ name }) => isValidDomain(name) && name.endsWith(`.${domain}`))
    .map(({ wildcard, name }) => (wildcard ? `*.${name}` : name))
  return [...new Set(inside)]
}

/** Turns raw form input into a usable target, or null when the domain is not valid yet. */
export function parseTarget(domainInput: string, orgInput = "", excludeInput: string[] = []): Target | null {
  const domain = normalizeTargetDomain(domainInput)
  if (!isValidDomain(domain)) return null
  const org = orgInput.trim().replace(/^@/, "")
  const exclude = hostsInside(domain, excludeInput).slice(0, MAX_EXCLUSIONS)
  return { domain, ...(isValidOrg(org) && { org }), ...(exclude.length > 0 && { exclude }) }
}

/** The brand part of a domain: "acme" for both shop.acme.com and acme.co.uk. */
export function brandKeyword(domain: string): string {
  const labels = domain.split(".")
  let index = labels.length - 2
  if (index > 0 && labels[labels.length - 1].length === 2 && SECOND_LEVEL.has(labels[index])) index--
  return labels[Math.max(index, 0)]
}

/** Removes quoted strings and /regex/ values so only the query's structure is left. */
export function stripLiterals(query: string): string {
  return query.replace(/"[^"]*"/g, '""').replace(/(^|[\s:(])\/(?:\\.|[^/\\\n])+\/(?=[\s)]|$)/g, "$1//")
}

/** Wraps a query with an OR outside any parentheses, so that added terms apply to every alternative. */
function group(query: string): string {
  let structure = stripLiterals(query)
  for (let previous = ""; previous !== structure; ) {
    previous = structure
    structure = structure.replace(/\([^()]*\)/g, "")
  }
  return /(^|\s)OR(\s|$)|\|/.test(structure) ? `(${query})` : query
}

export function hasPlaceholder(query: string): boolean {
  return query.search(PLACEHOLDER) !== -1
}

/** True when the dork cannot run until the user sets a target. */
export function needsTarget(dork: Pick<Dork, "query">, target: Target | null): boolean {
  return !target && hasPlaceholder(dork.query)
}

/** Leaves out-of-scope hosts out of a query that searches the target's own domain. */
function excludeHosts(query: string, platform: Platform, { domain, exclude }: Target): string {
  const own = {
    web: new RegExp(`(^|[\\s(])site:(\\*\\.)?${domain.replace(/\./g, "\\.")}(?=[\\s)/]|$)`),
    shodan: new RegExp(`(^|\\s)hostname:"?\\.?${domain.replace(/\./g, "\\.")}`),
    fofa: new RegExp(`(^|[\\s(])domain="${domain.replace(/\./g, "\\.")}"`),
    urlscan: new RegExp(`(^|[\\s(])page\\.domain:${domain.replace(/\./g, "\\.")}(?=[\\s)]|$)`),
  }
  // GitHub searches code, where a host is only a mention and leaving it out would hide useful files.
  if (!exclude?.length || platform === "github" || !own[platform].test(query)) return query
  // Every one of these filters already covers the subdomains of the host.
  const hosts = exclude.map((host) => host.replace(/^\*\./, ""))
  if (platform === "web") return `${group(query)} ${hosts.map((host) => `-site:${host}`).join(" ")}`
  if (platform === "shodan") return `${query} ${hosts.map((host) => `-hostname:${host}`).join(" ")}`
  if (platform === "fofa") return `${group(query)} ${hosts.map((host) => `&& host!="${host}"`).join(" ")}`
  return `${group(query)} ${hosts.map((host) => `AND NOT page.domain:${host}`).join(" ")}`
}

export function renderDork(dork: Pick<Dork, "query" | "platform" | "scope">, target: Target | null): string {
  if (!target) return dork.query
  return dork.scope === "global" ? dork.query : excludeHosts(applyTarget(dork, target), dork.platform, target)
}

function applyTarget(dork: Pick<Dork, "query" | "platform" | "scope">, target: Target): string {
  const { domain, org } = target

  switch (dork.scope) {
    case "global":
      return dork.query
    case "template": {
      const keyword = brandKeyword(domain)
      const values: Record<string, string> = { domain, org: org ?? keyword, keyword }
      return dork.query.replace(PLACEHOLDER, (_, name: string) => values[name])
    }
    case "mention":
      return `${group(dork.query)} "${domain}"`
    case "auto":
      if (dork.platform === "github") return `${org ? `org:${org}` : `"${domain}"`} ${group(dork.query)}`
      if (dork.platform === "shodan") return `hostname:${domain} ${dork.query}`
      if (dork.platform === "fofa") return `domain="${domain}" && ${group(dork.query)}`
      if (dork.platform === "urlscan") return `page.domain:${domain} AND ${group(dork.query)}`
      return `site:${domain} ${group(dork.query)}`
  }
}

/** A public bug bounty program with the hosts from its scope. A leading *. covers every subdomain. */
export interface Program {
  name: string
  platform: string
  url: string
  bounty: boolean
  /** GitHub organization, when the scope lists its repositories. */
  org?: string
  targets: string[]
  /** How many more hosts are in scope than `targets` holds. */
  more?: number
  out?: string[]
}

export interface ProgramData {
  updated: string
  programs: Program[]
}

const HOST = /^(\*\.)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/

// Links to an app or a repository, where the host itself does not belong to the program.
const SHARED_HOSTS = new Set([
  "github.com", "gitlab.com", "bitbucket.org", "play.google.com", "apps.apple.com", "itunes.apple.com", "testflight.apple.com",
  "chrome.google.com", "chromewebstore.google.com", "addons.mozilla.org", "marketplace.visualstudio.com", "hub.docker.com",
  "npmjs.com", "www.npmjs.com", "pypi.org", "apps.microsoft.com", "www.microsoft.com", "marketplace.atlassian.com",
])

/** Reads the hosts in one scope entry. An entry with anything else in it, such as a sentence, gives none. */
export function parseHosts(entry: string, { wholeHost = false } = {}): string[] {
  const hosts: string[] = []
  for (const part of entry.trim().toLowerCase().split(/[\s,;]+/).filter(Boolean)) {
    const [, host, path] = /^(?:[a-z]+:\/\/)?([^/:?#]+)(?::\d+)?(.*)$/.exec(part) ?? []
    if (!host || !HOST.test(host)) return []
    // Leaving out one page must not hide the rest of the host.
    if (wholeHost && !/^\/?\*?$/.test(path)) return []
    if (!SHARED_HOSTS.has(host.replace(/^\*\./, ""))) hosts.push(host)
  }
  return hosts
}

/** True when `pattern` (acme.com or *.acme.com) includes the host. */
export function covers(pattern: string, host: string): boolean {
  if (!pattern.startsWith("*.")) return pattern === host
  const base = pattern.slice(2)
  return host === base || host.endsWith(`.${base}`)
}

export type ScopeStatus = "in" | "out" | "unlisted"

export function scopeStatus(program: Program, domain: string): ScopeStatus {
  if (program.targets.includes(domain)) return "in"
  if (program.out?.some((pattern) => covers(pattern, domain))) return "out"
  return program.targets.some((pattern) => covers(pattern, domain)) ? "in" : "unlisted"
}

export function searchPrograms(programs: Program[], text: string, limit = 8): Program[] {
  const term = text.trim().toLowerCase()
  if (term.length < 2) return []
  const rank = ({ name, targets }: Program) => {
    const title = name.toLowerCase()
    if (title.startsWith(term)) return 0
    if (title.includes(term)) return 1
    return targets.some((host) => host.includes(term)) ? 2 : 3
  }
  return programs
    .map((program) => ({ program, order: rank(program) }))
    .filter(({ order }) => order < 3)
    .sort((a, b) => a.order - b.order)
    .slice(0, limit)
    .map(({ program }) => program)
}

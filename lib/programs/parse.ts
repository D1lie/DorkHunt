import { covers, parseHosts, type Program } from "./scope"

export const PROGRAM_FEEDS = ["hackerone", "bugcrowd", "intigriti", "yeswehack"] as const
export type ProgramFeed = (typeof PROGRAM_FEEDS)[number]

const LABELS: Record<ProgramFeed, string> = {
  hackerone: "HackerOne",
  bugcrowd: "Bugcrowd",
  intigriti: "Intigriti",
  yeswehack: "YesWeHack",
}

/** A few programs list thousands of hosts, which nobody picks from a menu. */
const MAX_TARGETS = 150

type Asset = Record<string, unknown>
interface RawProgram {
  id?: unknown
  name?: unknown
  url?: unknown
  offers_bounties?: boolean
  max_payout?: number
  max_bounty?: { value?: number } | number | null
  submission_state?: string
  status?: string
  disabled?: boolean
  targets?: { in_scope?: Asset[]; out_of_scope?: Asset[] }
}

const assetName = (asset: Asset) => String(asset.asset_identifier ?? asset.endpoint ?? asset.target ?? "")

function paysBounty({ offers_bounties, max_payout, max_bounty }: RawProgram): boolean {
  const amount = typeof max_bounty === "object" ? max_bounty?.value : max_bounty
  return Boolean(offers_bounties || max_payout || amount)
}

function findOrg(assets: Asset[]): string | undefined {
  const counts = new Map<string, number>()
  for (const asset of assets) {
    const org = /github\.com\/([a-z0-9](?:-?[a-z0-9])*)/i.exec(assetName(asset))?.[1].toLowerCase()
    if (org) counts.set(org, (counts.get(org) ?? 0) + 1)
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0]
}

export function parsePrograms(feed: ProgramFeed, json: string): Program[] {
  return (JSON.parse(json) as RawProgram[]).flatMap((raw) => {
    const closed = raw.disabled || (raw.submission_state ?? raw.status ?? "open") !== "open"
    const url = typeof raw.url === "string" ? raw.url : `https://yeswehack.com/programs/${raw.id}`
    if (closed || typeof raw.name !== "string" || !url.startsWith("https://")) return []

    const inScope = raw.targets?.in_scope ?? []
    const out = [...new Set((raw.targets?.out_of_scope ?? []).flatMap((asset) => parseHosts(assetName(asset), { wholeHost: true })))]
    const listed = [...new Set(inScope.flatMap((asset) => parseHosts(assetName(asset))))].filter((host) => !out.includes(host))
    const wildcards = listed.filter((host) => host.startsWith("*."))
    const targets = [
      ...wildcards,
      ...listed.filter((host) => !host.startsWith("*.") && !wildcards.some((pattern) => covers(pattern, host))),
    ]
    if (targets.length === 0) return []

    // Only hosts inside the scope can turn up in a search of it.
    const bases = targets.map((host) => host.replace(/^\*\./, ""))
    const excluded = out.filter((host) => bases.some((base) => host.replace(/^\*\./, "").endsWith(`.${base}`)))
    const org = findOrg(inScope)
    return [
      {
        name: raw.name.trim(),
        platform: LABELS[feed],
        url,
        bounty: paysBounty(raw),
        ...(org && { org }),
        targets: targets.slice(0, MAX_TARGETS),
        ...(targets.length > MAX_TARGETS && { more: targets.length - MAX_TARGETS }),
        ...(excluded.length > 0 && { out: excluded }),
      },
    ]
  })
}

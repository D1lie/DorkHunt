import { dorkKey, normalizeDork } from "./normalize"
import type { ArchiveDork, RawDork } from "./types"

/** A single update that adds more than this is a changed format or a compromised source, not news. */
const MAX_NEW = 1500

export interface MergeResult {
  dorks: ArchiveDork[]
  added: number
}

/**
 * Adds a source's new dorks to what is already archived. Nothing is ever removed, so a source that shrinks
 * or disappears does not take its dorks with it.
 *
 * @param taken keys used by the curated library, blocked entries and the sources before this one. New keys are added to it.
 * @throws when the source looks broken, so that its file is left alone
 */
export function mergeSource(existing: ArchiveDork[], incoming: RawDork[], taken: Set<string>, today: string): MergeResult {
  const usable = incoming.map(normalizeDork).filter((dork) => dork !== null)
  if (usable.length < Math.max(1, existing.length / 2)) {
    throw new Error(`only ${usable.length} usable dorks, but ${existing.length} are archived`)
  }

  const known = new Set(existing.map(dorkKey))
  const fresh: ArchiveDork[] = []
  for (const dork of usable) {
    const key = dorkKey(dork)
    if (known.has(key) || taken.has(key)) continue
    known.add(key)
    fresh.push(existing.length > 0 ? { ...dork, added: today } : dork)
  }
  if (existing.length > 0 && fresh.length > MAX_NEW) throw new Error(`${fresh.length} new dorks at once is suspicious`)

  known.forEach((key) => taken.add(key))
  return { dorks: [...existing, ...fresh], added: fresh.length }
}

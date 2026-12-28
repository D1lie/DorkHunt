import type { Category, Dork, DorkItem, DorkSource, Platform } from "./types"

export function dorkId(dork: Pick<Dork, "query" | "platform">): string {
  return `${dork.platform}:${dork.query}`
}

export function toItem(dork: Dork, source: DorkSource): DorkItem {
  return { ...dork, id: dorkId(dork), source }
}

/** Merges lists in order. The first copy of a dork wins. */
export function mergeItems(...lists: DorkItem[][]): DorkItem[] {
  const merged = new Map<string, DorkItem>()
  for (const item of lists.flat()) if (!merged.has(item.id)) merged.set(item.id, item)
  return [...merged.values()]
}

export interface DorkFilter {
  text: string
  platform: Platform | "all"
  category: Category | null
}

/** Every word must appear somewhere, in any order. */
function matches(item: DorkItem, terms: string[]): boolean {
  if (terms.length === 0) return true
  const text = `${item.query} ${item.category} ${item.description ?? ""}`.toLowerCase()
  return terms.every((term) => text.includes(term))
}

export function filterItems(items: DorkItem[], { text, platform, category }: DorkFilter): DorkItem[] {
  const terms = text.toLowerCase().split(/\s+/).filter(Boolean)
  return items.filter(
    (item) =>
      (platform === "all" || item.platform === platform) &&
      (!category || item.category === category) &&
      matches(item, terms)
  )
}

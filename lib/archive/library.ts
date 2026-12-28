import { readFileSync } from "node:fs"
import { join } from "node:path"
import { PROGRAM_DORKS, RECON_DORKS } from "@/lib/dorks/library"
import { ARCHIVE_SOURCES, type ArchiveSource } from "./sources"
import type { ArchiveDork } from "./types"

export type ArchiveEntry = ArchiveDork & { origin: string }

export interface ArchiveData {
  updated: string
  sources: (ArchiveSource & { count: number })[]
  dorks: ArchiveEntry[]
}

const read = <T>(file: string): T => JSON.parse(readFileSync(join(process.cwd(), "data", "archive", file), "utf8")) as T

const CURATED: ArchiveSource = {
  id: "curated",
  name: "DorkHunt curated library",
  url: "https://github.com/D1lie/DorkHunt",
  license: "MIT",
}

/** Reads the files instead of importing them, which keeps 3 MB of JSON out of the type checker. */
export function loadArchive(): ArchiveData {
  const lists: { source: ArchiveSource; dorks: ArchiveDork[] }[] = [
    { source: CURATED, dorks: [...RECON_DORKS, ...PROGRAM_DORKS] },
    ...ARCHIVE_SOURCES.map((source) => ({ source, dorks: read<ArchiveDork[]>(`${source.id}.json`) })),
  ]
  const dorks = lists.flatMap(({ source, dorks }) =>
    // Newest first inside a source. Sources without dates keep their own order.
    [...dorks].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")).map((dork) => ({ ...dork, origin: source.id }))
  )
  return {
    updated: read<{ updated: string }>("meta.json").updated,
    sources: lists.map(({ source, dorks }) => ({ ...source, count: dorks.length })),
    // What the scheduled updates found goes above everything else.
    dorks: dorks.sort((a, b) => (b.added ?? "").localeCompare(a.added ?? "")),
  }
}

import type { Category, Dork, Platform } from "@/lib/dorks/types"

/** One entry in data/archive/*.json. */
export interface ArchiveDork extends Dork {
  /** Page that describes this dork at its source. */
  ref?: string
  /** When the source published it. */
  date?: string
  /** When a scheduled update found it. Absent for the first import. */
  added?: string
}

/** A dork as its source wrote it, before cleaning. */
export interface RawDork {
  text: string
  platform: Platform
  category?: Category
  /** Used when the query itself gives no hint. */
  fallbackCategory?: Category
  description?: string
  ref?: string
  date?: string
  /** True for dorks that find programs, which a target must not change. */
  global?: boolean
}

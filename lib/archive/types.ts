import type { Category, Dork, Platform } from "@/lib/dorks/types"

export interface ArchiveDork extends Dork {
  ref?: string
  date?: string
  /** When a scheduled update found it. Absent for the first import. */
  added?: string
}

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

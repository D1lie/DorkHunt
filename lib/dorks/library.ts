import fofa from "@/data/dorks/fofa.json"
import github from "@/data/dorks/github.json"
import programs from "@/data/dorks/programs.json"
import shodan from "@/data/dorks/shodan.json"
import urlscan from "@/data/dorks/urlscan.json"
import web from "@/data/dorks/web.json"
import type { Dork } from "./types"

// tests/data.test.ts checks every entry against dorkSchema, so the casts are safe.
export const RECON_DORKS = [...web, ...github, ...shodan, ...fofa, ...urlscan] as Dork[]
export const PROGRAM_DORKS = programs as Dork[]

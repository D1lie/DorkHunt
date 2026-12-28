/**
 * Saves the public scope of bug bounty programs to data/programs/programs.json.
 * Run with `npm run programs:update`. The same GitHub Action as the archive runs it.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { parsePrograms, PROGRAM_FEEDS } from "@/lib/programs/parse"
import type { ProgramData } from "@/lib/programs/scope"

const FILE = "data/programs/programs.json"
const SOURCE = "https://raw.githubusercontent.com/arkadiyt/bounty-targets-data/main/data"

async function main() {
  const lists = await Promise.all(
    PROGRAM_FEEDS.map(async (feed) => {
      const response = await fetch(`${SOURCE}/${feed}_data.json`, { signal: AbortSignal.timeout(60_000) })
      if (!response.ok) throw new Error(`${feed} answered ${response.status}`)
      return parsePrograms(feed, await response.text())
    })
  )
  lists.forEach((list, i) => console.log(`${PROGRAM_FEEDS[i]}: ${list.length} programs`))

  // The source sometimes lists the same program twice.
  const unique = new Map(lists.flat().map((program) => [program.url, program]))
  const programs = [...unique.values()].sort((a, b) => a.name.localeCompare(b.name, "en") || a.url.localeCompare(b.url))
  const current: ProgramData | null = existsSync(FILE) ? (JSON.parse(readFileSync(FILE, "utf8")) as ProgramData) : null
  if (lists.some((list) => list.length === 0) || programs.length < (current?.programs.length ?? 0) / 2) {
    throw new Error("Far fewer programs than before, so the saved scope was kept")
  }
  // The date always moves, because it tells hunters when the scope was last checked.
  const updated = new Date().toISOString().slice(0, 10)
  writeFileSync(FILE, `{"updated":"${updated}","programs":[\n${programs.map((row) => JSON.stringify(row)).join(",\n")}\n]}\n`)
  console.log(`${programs.length} programs saved`)
}

void main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})

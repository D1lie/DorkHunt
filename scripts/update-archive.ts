/**
 * Collects dorks from every source in lib/archive/sources.ts into data/archive/.
 * Run with `npm run archive:update`. A GitHub Action runs it twice a week.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { mergeSource } from "@/lib/archive/merge"
import { dorkKey } from "@/lib/archive/normalize"
import { parseGhdb, parseLines, parseMarkdown, parseProjectDiscovery } from "@/lib/archive/parse"
import { ARCHIVE_SOURCES } from "@/lib/archive/sources"
import type { ArchiveDork, RawDork } from "@/lib/archive/types"

const ARCHIVE = "data/archive"

async function get(url: string): Promise<string> {
  const headers: Record<string, string> = { "User-Agent": "dork-archive-updater" }
  // Only GitHub's API may see the token. It raises the hourly request limit.
  if (process.env.GITHUB_TOKEN && url.startsWith("https://api.github.com/")) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.text()
}

const raw = (repo: string, path: string) => get(`https://raw.githubusercontent.com/${repo}/HEAD/${path}`)

/** Every topic list in the repository, so new ones are picked up without a code change. */
async function proviesec(): Promise<RawDork[]> {
  const repo = "Proviesec/google-dorks"
  const tree = JSON.parse(await get(`https://api.github.com/repos/${repo}/git/trees/HEAD?recursive=1`)) as { tree: { path: string }[] }
  const paths = tree.tree
    .map(({ path }) => path)
    // Its README calls all-google-dorks.txt an unverified archive with malformed entries.
    .filter((path) => /google-dorks[\w-]*\.txt$/.test(path) && !path.endsWith("all-google-dorks.txt"))
  const files = await Promise.all(paths.map(async (path) => ({ path, text: await raw(repo, path) })))
  return files.flatMap(({ path, text }) =>
    parseLines(
      text,
      path.includes("bug-bounty-programs") ? { platform: "web", category: "Program Discovery", global: true } : { platform: "web" }
    )
  )
}

const LOADERS: Record<string, () => Promise<RawDork[]>> = {
  taksec: async () => parseMarkdown(await raw("TakSec/google-dorks-bug-bounty", "README.md"), { platform: "web" }),
  searchme: async () => parseMarkdown(await raw("manojxshrestha/searchme", "README.md"), { platform: "web" }),
  programs: async () =>
    parseLines(await raw("theomkashyap/bug-bounty-google-dorks", "dorks/all-dorks.txt"), {
      platform: "web",
      category: "Program Discovery",
      global: true,
    }),
  "github-dorks": async () => parseLines(await raw("techgaun/github-dorks", "github-dorks.txt"), { platform: "github" }),
  proviesec,
  projectdiscovery: async () => parseProjectDiscovery(await raw("projectdiscovery/awesome-search-queries", "QUERIES.json")),
  ghdb: async () => parseGhdb(await get("https://gitlab.com/exploit-database/exploitdb/-/raw/main/ghdb.xml")),
}

const readJson = <T>(path: string, fallback: T): T => (existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as T) : fallback)

/** One dork per line, so an update is easy to review as a diff. */
const toLines = (rows: unknown[]) => `[\n${rows.map((row) => `  ${JSON.stringify(row)}`).join(",\n")}\n]\n`

async function main() {
  const today = new Date().toISOString().slice(0, 10)
  mkdirSync(ARCHIVE, { recursive: true })

  const taken = new Set<string>()
  for (const file of readdirSync("data/dorks")) {
    readJson<ArchiveDork[]>(`data/dorks/${file}`, []).forEach((dork) => taken.add(dorkKey(dork)))
  }
  readJson<ArchiveDork[]>(`${ARCHIVE}/blocked.json`, []).forEach((dork) => taken.add(dorkKey(dork)))

  // Downloads run together, but merging is in order so that the same source always wins a duplicate.
  const downloads = await Promise.allSettled(ARCHIVE_SOURCES.map(({ id }) => LOADERS[id]()))
  let total = 0
  let failures = 0

  ARCHIVE_SOURCES.forEach(({ id }, i) => {
    const path = `${ARCHIVE}/${id}.json`
    const existing = readJson<ArchiveDork[]>(path, [])
    const download = downloads[i]
    try {
      if (download.status === "rejected") throw download.reason
      const { dorks, added } = mergeSource(existing, download.value, taken, today)
      if (added > 0) writeFileSync(path, toLines(dorks))
      total += added
      console.log(`${id}: ${added} new, ${dorks.length} archived, ${download.value.length} at the source`)
    } catch (error) {
      failures++
      existing.forEach((dork) => taken.add(dorkKey(dork)))
      console.log(`::warning::${id} was not updated: ${error instanceof Error ? error.message : error}`)
    }
  })

  if (total > 0) writeFileSync(`${ARCHIVE}/meta.json`, `${JSON.stringify({ updated: today })}\n`)
  console.log(`${total} new dorks in total`)
  if (failures === ARCHIVE_SOURCES.length) throw new Error("No source could be read")
}

void main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})

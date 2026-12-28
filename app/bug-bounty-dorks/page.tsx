"use client"

import { useEffect, useState } from "react"
import { Search } from "lucide-react"
import { DorkList } from "@/components/dork-list"
import { EmptyState } from "@/components/empty-state"
import { EngineSelect } from "@/components/engine-select"
import { ExportButtons } from "@/components/export-buttons"
import { Footer } from "@/components/footer"
import { DorkListSkeleton } from "@/components/loading-skeleton"
import { Navbar } from "@/components/navbar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { filterItems, toItem } from "@/lib/dorks/items"
import type { Dork, DorkItem } from "@/lib/dorks/types"
import { updateTarget, useTarget } from "@/lib/storage"

/** Each one is the start of the descriptions in data/dorks/programs.json. */
const TOPICS = [
  "One company", "Self-hosted", "Pays rewards", "New programs", "Platform", "Crypto", "AI product", "Industry", "Government", "Language",
]

export default function BugBountyDorksPage() {
  const [dorks, setDorks] = useState<DorkItem[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [text, setText] = useState("")
  const [topic, setTopic] = useState<string | null>(null)
  const { form, target } = useTarget()

  useEffect(() => {
    fetch("/api/bug-bounty-dorks")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: { dorks: Dork[] }) => setDorks(data.dorks.map((dork) => toItem(dork, "curated"))))
      .catch(() => {
        setDorks([])
        setFailed(true)
      })
  }, [])

  const inTopic = (dorks ?? []).filter(({ description }) => !topic || description?.startsWith(`${topic}: `))
  const filtered = filterItems(inTopic, { text, platform: "all", category: null })

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="container py-8">
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-bold tracking-tight">Bug Bounty Dorks</h1>
            <p className="text-muted-foreground">Find bug bounty programs, disclosure policies and security contacts</p>
          </div>

          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Topic">
            {TOPICS.map((name) => (
              <button key={name} type="button" aria-pressed={topic === name} onClick={() => setTopic(topic === name ? null : name)}>
                <Badge variant={topic === name ? "default" : "outline"}>{name}</Badge>
              </button>
            ))}
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-2">
            <Input
              aria-label="Company domain (optional)"
              placeholder="Check a company, e.g. example.com"
              value={form.domain}
              onChange={(e) => updateTarget({ domain: e.target.value })}
              className="min-w-48 flex-1"
            />
            <Input
              aria-label="Filter dorks"
              placeholder="Search dorks..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-w-48 flex-1"
            />
            <EngineSelect />
            {filtered.length > 0 && <ExportButtons dorks={filtered} target={target} filePrefix="bug-bounty-dorks" />}
          </div>

          {dorks === null ? (
            <DorkListSkeleton count={10} />
          ) : filtered.length > 0 ? (
            <>
              <p className="mb-4 text-sm text-muted-foreground">
                Showing {filtered.length} of {dorks.length} dorks
              </p>
              <DorkList key={`${topic}|${text}`} dorks={filtered} target={target} />
            </>
          ) : (
            <EmptyState
              icon={Search}
              title={failed ? "The dorks did not load" : "No dorks found"}
              description={failed ? "Reload the page to try again." : "Try a different search."}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

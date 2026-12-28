"use client"

import { useDeferredValue, useEffect, useMemo, useState } from "react"
import { Filter, Rss, Search } from "lucide-react"
import { DorkList } from "@/components/dork-list"
import { DorkSearchSidebar } from "@/components/dork-search-sidebar"
import { EmptyState } from "@/components/empty-state"
import { ExportButtons } from "@/components/export-buttons"
import { Footer } from "@/components/footer"
import { DorkListSkeleton } from "@/components/loading-skeleton"
import { Navbar } from "@/components/navbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ArchiveData } from "@/lib/archive/library"
import { isNew } from "@/lib/archive/recent"
import { filterItems, toItem } from "@/lib/dorks/items"
import { PLATFORM_LABELS } from "@/lib/dorks/platforms"
import { CATEGORIES, PLATFORMS, type Category, type DorkItem, type Platform } from "@/lib/dorks/types"
import { clearRecentTargets, clearTarget, useTarget } from "@/lib/storage"

const ALL = "all"
const NEW = "new"

export default function ArchivePage() {
  const [data, setData] = useState<(Omit<ArchiveData, "dorks"> & { dorks: DorkItem[] }) | null>(null)
  const [failed, setFailed] = useState(false)
  const [platform, setPlatform] = useState<Platform | "all">(ALL)
  const [category, setCategory] = useState<Category | null>(null)
  const [origin, setOrigin] = useState<string>(ALL)
  const [text, setText] = useState("")
  // Keeps typing smooth while thousands of dorks are filtered.
  const deferredText = useDeferredValue(text)
  const { target } = useTarget()

  useEffect(() => {
    fetch("/api/archive")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((archive: ArchiveData) => setData({ ...archive, dorks: archive.dorks.map((dork) => toItem(dork, "curated")) }))
      .catch(() => setFailed(true))
  }, [])

  const newCount = useMemo(() => (data?.dorks ?? []).filter((dork) => isNew(dork.added)).length, [data])

  const { dorks, categories } = useMemo(() => {
    const fromOrigin = (data?.dorks ?? []).filter((dork) =>
      origin === NEW ? isNew(dork.added) : origin === ALL || dork.origin === origin
    )
    const matching = filterItems(fromOrigin, { text: deferredText, platform, category: null })
    const counts = new Map<Category, number>()
    for (const dork of matching) counts.set(dork.category, (counts.get(dork.category) ?? 0) + 1)
    return {
      dorks: category ? matching.filter((dork) => dork.category === category) : matching,
      categories: CATEGORIES.map((name) => ({ name, count: counts.get(name) ?? 0 })).filter(
        ({ name, count }) => count > 0 || name === category
      ),
    }
  }, [data, origin, deferredText, platform, category])

  const resetFilters = () => {
    setPlatform(ALL)
    setCategory(null)
    setOrigin(ALL)
    setText("")
  }

  const sidebar = (
    <DorkSearchSidebar
      categories={categories}
      category={category}
      onCategoryChange={setCategory}
      onReset={() => {
        resetFilters()
        clearTarget()
        clearRecentTargets()
      }}
    />
  )

  const activeFilters = Number(category !== null) + Number(target !== null)

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="container py-8">
          <div className="flex gap-6">
            <aside className="hidden w-64 shrink-0 lg:block">
              <div className="custom-scrollbar sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-lg border border-border bg-card p-6">
                {sidebar}
              </div>
            </aside>

            <div className="min-w-0 flex-1 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="mb-2 text-3xl font-bold tracking-tight">Dork Archive</h1>
                  <p className="text-muted-foreground">
                    {data
                      ? `${data.dorks.length.toLocaleString("en")} dorks from ${data.sources.length} collections. Last new dork: ${data.updated}`
                      : "Dorks from public collections, checked for new ones twice a week"}
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <a href="/feed.xml">
                    <Rss className="mr-2 h-4 w-4" />
                    New dorks by RSS
                  </a>
                </Button>
              </div>

              <div className="lg:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Filter className="mr-2 h-4 w-4" />
                      Target and filters
                      {activeFilters > 0 && <Badge className="ml-2">{activeFilters}</Badge>}
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="overflow-y-auto" aria-describedby={undefined}>
                    <SheetTitle className="sr-only">Target and filters</SheetTitle>
                    {sidebar}
                  </SheetContent>
                </Sheet>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Tabs value={platform} onValueChange={(value) => setPlatform(value as Platform | "all")}>
                  <TabsList aria-label="Platform" className="h-auto flex-wrap justify-start">
                    <TabsTrigger value={ALL}>All platforms</TabsTrigger>
                    {PLATFORMS.map((name) => (
                      <TabsTrigger key={name} value={name}>
                        {PLATFORM_LABELS[name]}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
                <select
                  aria-label="Collection"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="h-9 min-w-0 max-w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value={ALL}>All collections</option>
                  <option value={NEW}>New in the last 30 days ({newCount})</option>
                  {data?.sources.map(({ id, name, count }) => (
                    <option key={id} value={id}>
                      {name} ({count.toLocaleString("en")})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Input
                  aria-label="Filter dorks"
                  placeholder="Search, e.g. jenkins login or wp-content"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="min-w-48 flex-1"
                />
                {dorks.length > 0 && <ExportButtons dorks={dorks} target={target} filePrefix="dork-archive" />}
              </div>

              {failed ? (
                <EmptyState icon={Search} title="The archive did not load" description="Reload the page to try again." />
              ) : data === null ? (
                <DorkListSkeleton count={10} />
              ) : dorks.length > 0 ? (
                <>
                  <p className="text-sm text-muted-foreground">{dorks.length.toLocaleString("en")} {dorks.length === 1 ? "dork" : "dorks"}</p>
                  <DorkList key={`${origin}|${platform}|${category}|${deferredText}`} dorks={dorks} target={target} />
                </>
              ) : (
                <EmptyState
                  icon={Search}
                  title="No results found"
                  description={
                    origin === NEW && newCount === 0
                      ? "The automatic update has not found new dorks in the last 30 days."
                      : "No dorks match your filters."
                  }
                  action={
                    <Button variant="outline" onClick={resetFilters}>
                      Reset Filters
                    </Button>
                  }
                />
              )}

              {data && (
                <section className="rounded-lg border border-border bg-card p-6">
                  <h2 className="mb-3 text-lg font-semibold">Where these come from</h2>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {data.sources.map(({ id, name, url, license, count }) => (
                      <li key={id}>
                        <a href={url} target="_blank" rel="noopener noreferrer" className="text-foreground hover:text-primary">
                          {name}
                        </a>{" "}
                        ({count.toLocaleString("en")} dorks, {license})
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Imported dorks were cleaned up, duplicates were removed and searches for private people were left out. They are
                    checked for valid syntax, not for results.
                  </p>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

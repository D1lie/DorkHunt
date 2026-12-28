"use client"

import { useEffect, useMemo, useState } from "react"
import { AlertCircle, Bookmark, Filter, Search, Sparkles, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { DorkList } from "@/components/dork-list"
import { DorkSearchSidebar } from "@/components/dork-search-sidebar"
import { EmptyState } from "@/components/empty-state"
import { ExportButtons } from "@/components/export-buttons"
import { Footer } from "@/components/footer"
import { DorkListSkeleton } from "@/components/loading-skeleton"
import { Navbar } from "@/components/navbar"
import { ReconLinks } from "@/components/recon-links"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useDorkGenerator } from "@/hooks/use-dork-generator"
import { filterItems, mergeItems, toItem } from "@/lib/dorks/items"
import { PLATFORM_LABELS } from "@/lib/dorks/platforms"
import { CATEGORIES, PLATFORMS, type Category, type Dork, type DorkItem, type Platform } from "@/lib/dorks/types"
import { clearRecentTargets, clearTarget, markOnboardingSeen, saveDorks, useOnboardingSeen, useSavedDorks, useTarget } from "@/lib/storage"

const SOURCES = { default: "Default", generated: "Generated", saved: "Saved", all: "All" } as const
type SourceMode = keyof typeof SOURCES

const QUICK_PRESETS = [
  { label: "Admin Panels", query: "admin panels and login portals" },
  { label: "API Discovery", query: "api documentation, swagger and graphql" },
  { label: "Sensitive Files", query: "config files and environment variables" },
  { label: "Leaked Keys", query: "ssh keys, private keys and certificates" },
  { label: "Backups", query: "database dumps and backup files" },
  { label: "CI/CD", query: "jenkins, gitlab and build pipeline secrets" },
]

export default function DorkSearchPage() {
  const [prompt, setPrompt] = useState("")
  const [text, setText] = useState("")
  const [platform, setPlatform] = useState<Platform | "all">("all")
  const [category, setCategory] = useState<Category | null>(null)
  const [source, setSource] = useState<SourceMode>("default")
  const [library, setLibrary] = useState<DorkItem[] | null>(null)
  const [libraryFailed, setLibraryFailed] = useState(false)

  const saved = useSavedDorks()
  const onboardingSeen = useOnboardingSeen()
  const generator = useDorkGenerator()
  const { target } = useTarget()

  useEffect(() => {
    fetch("/api/default-dorks")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: { dorks: Dork[] }) => setLibrary(data.dorks.map((dork) => toItem(dork, "curated"))))
      .catch(() => {
        setLibrary([])
        setLibraryFailed(true)
      })
  }, [])

  const lists = useMemo<Record<SourceMode, DorkItem[]>>(() => {
    const curated = library ?? []
    return { default: curated, generated: generator.items, saved, all: mergeItems(generator.items, curated, saved) }
  }, [library, generator.items, saved])

  const countFor = (mode: SourceMode) => filterItems(lists[mode], { text, platform, category }).length
  const dorks = filterItems(lists[source], { text, platform, category })

  const onPlatform = filterItems(lists[source], { text: "", platform, category: null })
  const categories = CATEGORIES.map((name) => ({
    name,
    count: onPlatform.filter((item) => item.category === name).length,
  })).filter(({ name, count }) => count > 0 || name === category)

  const handleGenerate = async () => {
    const ok = await generator.generate({
      query: prompt,
      platform: platform === "all" ? undefined : platform,
      hasTarget: target !== null,
    })
    if (!ok) return
    // Leftover filters would hide what was just generated.
    setText("")
    setCategory(null)
    setSource("generated")
  }

  const handleClear = () => {
    setPrompt("")
    setText("")
    generator.clear()
    setSource("default")
  }

  const handleSaveAll = () => {
    if (saveDorks(dorks)) toast.success(`Saved ${dorks.length} dorks to your collection`)
    else toast.error("Your browser refused to store these. Its storage may be full.")
  }

  const resetFilters = () => {
    setPlatform("all")
    setCategory(null)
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
        toast.success("Filters and recent targets cleared")
      }}
    />
  )

  const activeFilters = Number(category !== null) + Number(target !== null)
  const locked = generator.secondsLeft !== null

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
              <div>
                <h1 className="mb-2 text-3xl font-bold tracking-tight">Dork Search</h1>
                <p className="text-muted-foreground">
                  Web, GitHub, Shodan, FOFA and urlscan.io dorks, scoped to your target and opened on the right platform
                </p>
              </div>

              {!onboardingSeen && (
                <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/10 p-4">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div className="flex-1">
                    <h2 className="mb-1 text-sm font-semibold">Quick Tips</h2>
                    <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                      <li>Pick a bug bounty program or type a domain, and every dork is scoped to it without the out-of-scope hosts</li>
                      <li>Use Open next to work through the dorks. Your progress is kept for each target</li>
                      <li>Add the GitHub organization to search only its code</li>
                      <li>Open the details of a dork to see what it finds and which results to ignore</li>
                    </ul>
                  </div>
                  <button
                    onClick={markOnboardingSeen}
                    aria-label="Dismiss tips"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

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

              <form
                className="space-y-4 rounded-lg border border-border bg-card p-6"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!generator.generating && !locked) void handleGenerate()
                }}
              >
                <Input
                  aria-label="Describe what you want to find"
                  placeholder="Describe what to find, e.g. exposed Spring Boot actuators"
                  value={prompt}
                  maxLength={500}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="text-base"
                />
                <div className="flex flex-wrap gap-2">
                  {QUICK_PRESETS.map((preset) => (
                    <button key={preset.label} type="button" onClick={() => setPrompt(preset.query)}>
                      <Badge variant="outline" className="hover:bg-accent">
                        {preset.label}
                      </Badge>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button type="submit" disabled={generator.generating || locked} className="glow">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {generator.generating
                      ? "Generating..."
                      : locked
                      ? `Available in ${generator.secondsLeft}s`
                      : `Generate${platform === "all" ? "" : ` for ${PLATFORM_LABELS[platform]}`}`}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleClear}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Clear
                  </Button>
                </div>
                {generator.error && (
                  <div role="alert" className="flex items-start gap-3 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4 text-sm">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-yellow-500" />
                    <div className="flex-1">
                      <p className="text-yellow-500">{generator.error}</p>
                      <p className="mt-1 text-muted-foreground">The curated dorks below still work.</p>
                    </div>
                    <button
                      type="button"
                      onClick={generator.dismissError}
                      aria-label="Dismiss error"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </form>

              <div className="flex flex-wrap gap-3">
                <Tabs value={platform} onValueChange={(value) => setPlatform(value as Platform | "all")}>
                  <TabsList aria-label="Platform" className="h-auto flex-wrap justify-start">
                    <TabsTrigger value="all">All platforms</TabsTrigger>
                    {PLATFORMS.map((name) => (
                      <TabsTrigger key={name} value={name}>
                        {PLATFORM_LABELS[name]}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
                <Tabs value={source} onValueChange={(value) => setSource(value as SourceMode)}>
                  <TabsList aria-label="Source" className="h-auto flex-wrap justify-start">
                    {(Object.keys(SOURCES) as SourceMode[]).map((mode) => (
                      <TabsTrigger key={mode} value={mode}>
                        {SOURCES[mode]} ({countFor(mode)})
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Input
                  aria-label="Filter dorks"
                  placeholder="Filter by text, category or description..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="min-w-48 flex-1"
                />
                {dorks.length > 0 && (
                  <>
                    <ExportButtons dorks={dorks} target={target} filePrefix="dorks" />
                    <Button variant="outline" size="sm" onClick={handleSaveAll}>
                      <Bookmark className="mr-2 h-4 w-4" />
                      Save All
                    </Button>
                  </>
                )}
              </div>

              {target && <ReconLinks domain={target.domain} />}

              {library === null ? (
                <DorkListSkeleton count={10} />
              ) : dorks.length > 0 ? (
                <DorkList key={`${source}|${platform}|${category}|${text}`} dorks={dorks} target={target} />
              ) : (
                <EmptyState
                  icon={Search}
                  title={libraryFailed && source !== "saved" ? "The dork library did not load" : "No results found"}
                  description={
                    libraryFailed && source !== "saved"
                      ? "Reload the page to try again."
                      : lists[source].length > 0
                      ? "No dorks match your filters."
                      : source === "saved"
                      ? "Dorks you save will appear here."
                      : "Describe what you want to find and generate dorks to see them here."
                  }
                  action={
                    lists[source].length > 0 ? (
                      <Button variant="outline" onClick={resetFilters}>
                        Reset Filters
                      </Button>
                    ) : undefined
                  }
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

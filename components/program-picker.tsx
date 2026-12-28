"use client"

import { useState } from "react"
import { ExternalLink, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { scopeStatus, searchPrograms, type Program, type ProgramData } from "@/lib/programs/scope"
import { addRecentTarget, updateTarget, useTarget } from "@/lib/storage"

const bare = (host: string) => host.replace(/^\*\./, "")

/** Fills in the target from a bug bounty program's public scope. */
export function ProgramPicker() {
  const { form, target } = useTarget()
  const { program } = form
  const [data, setData] = useState<ProgramData | "loading" | "failed" | null>(null)
  const [text, setText] = useState("")

  const load = () => {
    if (data !== null && data !== "failed") return
    setData("loading")
    fetch("/api/programs")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((loaded: ProgramData) => setData(loaded))
      .catch(() => setData("failed"))
  }

  const pickTarget = (host: string) => {
    updateTarget({ domain: bare(host) })
    addRecentTarget(bare(host))
  }

  const pickProgram = (picked: Program) => {
    updateTarget({ program: picked, org: picked.org ?? "", exclude: "" })
    pickTarget(picked.targets[0])
    setText("")
  }

  // Its GitHub organization must not stay behind and scope the next target.
  const removeProgram = () => updateTarget({ program: null, ...(form.org === program?.org && { org: "" }) })

  if (program) {
    const status = target && scopeStatus(program, target.domain)
    const current = program.targets.find((host) => bare(host) === target?.domain) ?? ""
    return (
      <div className="space-y-2 rounded-md border border-primary/20 bg-primary/5 p-3 text-sm">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="break-words font-medium">{program.name}</p>
            <p className="text-xs text-muted-foreground">
              {program.platform}, {program.bounty ? "pays bounties" : "no bounty"}
            </p>
          </div>
          <Button size="sm" variant="ghost" className="h-7 px-1.5" onClick={removeProgram} aria-label="Remove program">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <select
          aria-label="In-scope target"
          value={current}
          onChange={(e) => e.target.value && pickTarget(e.target.value)}
          className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {!current && <option value="">Pick an in-scope target</option>}
          {program.targets.map((host) => (
            <option key={host} value={host}>
              {host}
            </option>
          ))}
        </select>
        {program.more && <p className="text-xs text-muted-foreground">{program.more.toLocaleString("en")} more on the program page.</p>}
        {status === "out" && <p className="text-xs text-red-400">{target?.domain} is listed as out of scope.</p>}
        {status === "unlisted" && <p className="text-xs text-yellow-500">{target?.domain} is not in this program&apos;s scope.</p>}
        <a
          href={program.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          Read the rules before you test
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    )
  }

  const loaded = data !== null && typeof data === "object" ? data : null
  const results = loaded ? searchPrograms(loaded.programs, text) : []
  return (
    <div className="space-y-2">
      <Input
        aria-label="Find a bug bounty program"
        placeholder="Find a program"
        value={text}
        onFocus={load}
        onChange={(e) => {
          load()
          setText(e.target.value)
        }}
      />
      {data === "failed" && <p className="text-xs text-yellow-500">The programs did not load. Type a domain instead.</p>}
      {text.trim().length >= 2 && data === "loading" && <p className="text-xs text-muted-foreground">Loading programs...</p>}
      {loaded && text.trim().length >= 2 && (
        <>
          <ul className="space-y-1">
            {results.map((result) => (
              <li key={result.url}>
                <button
                  type="button"
                  onClick={() => pickProgram(result)}
                  className="w-full rounded-md border border-border px-2.5 py-2 text-left text-sm hover:border-primary/40 hover:bg-primary/10"
                >
                  <span className="block break-words">{result.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {result.platform}
                    {result.bounty && ", pays bounties"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            {results.length === 0 && "No public program found. "}Scopes from {loaded.updated}.
          </p>
        </>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
import { Bookmark, Check, ChevronDown, CircleCheck, Copy, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { isNew } from "@/lib/archive/recent"
import { ARCHIVE_SOURCES } from "@/lib/archive/sources"
import { CATEGORY_GUIDES } from "@/lib/dorks/categories"
import { getSearchLink, PLATFORM_LABELS, type WebEngine } from "@/lib/dorks/platforms"
import { needsTarget, renderDork } from "@/lib/dorks/target"
import type { DorkItem, Severity, Target } from "@/lib/dorks/types"
import { removeSavedDork, saveDorks } from "@/lib/storage"
import { cn } from "@/lib/utils"

const SEVERITY_STYLES: Record<Severity, string> = {
  high: "border-red-500/40 text-red-400",
  medium: "border-yellow-500/40 text-yellow-400",
  low: "border-border text-muted-foreground",
  info: "border-border text-muted-foreground",
}

const actionStyle = "h-11 w-11 p-0 hover:bg-primary/10 hover:text-primary sm:h-8 sm:w-8"

interface DorkRowProps {
  dork: DorkItem
  target: Target | null
  engine: WebEngine
  saved: boolean
  checked?: boolean
  /** Only given while a target is set, because progress is kept per target. */
  onCheck?: (checked: boolean) => void
}

export function DorkRow({ dork, target, engine, saved, checked = false, onCheck }: DorkRowProps) {
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState(false)
  const query = renderDork(dork, target)
  const link = needsTarget(dork, target) ? null : getSearchLink(query, dork.platform, engine)
  const guide = CATEGORY_GUIDES[dork.category]

  const collection = ARCHIVE_SOURCES.find(({ id }) => id === dork.origin)

  const askForTarget = () => toast.info("Set a target domain first, so this dork knows what to search")

  const handleOpen = () => {
    // The link must still be on the page when the browser follows it, and a checked row may be hidden.
    if (onCheck) setTimeout(() => onCheck(true))
    warnAboutOperators()
  }

  const warnAboutOperators = () => {
    if (!link || link.unsupported.length === 0) return
    const operators = link.unsupported.map((op) => `${op}:`).join(" and ")
    toast.warning(`${link.label} does not document ${operators}, so results may be too broad`, { id: "operators" })
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(query)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Failed to copy")
    }
  }

  const handleSave = () => {
    const ok = saved ? removeSavedDork(dork.id) : saveDorks([dork])
    if (!ok) toast.error("Your browser refused to store this. Its storage may be full.")
  }

  const linkProps = link && { href: link.url, target: "_blank", rel: "noopener noreferrer", onClick: handleOpen }
  const queryStyle = "block w-full break-all text-left font-mono text-sm text-foreground hover:text-primary"

  return (
    <li className={cn("rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/50", checked && "opacity-60")}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{PLATFORM_LABELS[dork.platform]}</Badge>
            <Badge variant="outline">{dork.category}</Badge>
            <Badge variant="outline" className={cn("capitalize", SEVERITY_STYLES[dork.severity])}>
              {dork.severity}
            </Badge>
            {dork.source === "generated" && <Badge>AI</Badge>}
            {isNew(dork.added) && <Badge>New</Badge>}
          </div>
          {linkProps ? (
            <a {...linkProps} className={queryStyle}>
              {query}
            </a>
          ) : (
            <button type="button" onClick={askForTarget} className={queryStyle}>
              {query}
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {linkProps && (
            <Button size="sm" variant="ghost" className={actionStyle} asChild>
              <a {...linkProps} aria-label={`Open on ${link.label}`} title={`Open on ${link.label}`}>
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
          {onCheck && (
            <Button
              size="sm"
              variant="ghost"
              className={actionStyle}
              onClick={() => onCheck(!checked)}
              aria-label="Checked"
              aria-pressed={checked}
              title={checked ? "Mark as not checked" : "Mark as checked"}
            >
              <CircleCheck className={cn("h-4 w-4", checked && "text-primary")} />
            </Button>
          )}
          <Button size="sm" variant="ghost" className={actionStyle} onClick={handleCopy} aria-label="Copy dork" title="Copy">
            {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className={actionStyle}
            onClick={handleSave}
            aria-label="Save dork"
            aria-pressed={saved}
            title={saved ? "Remove from saved" : "Save"}
          >
            <Bookmark className={cn("h-4 w-4", saved && "fill-current text-primary")} />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className={actionStyle}
            onClick={() => setOpen(!open)}
            aria-label="Details"
            aria-expanded={open}
            title="Details"
          >
            <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
          </Button>
        </div>
      </div>

      {open && (
        <dl className="mt-3 space-y-2 border-t border-border pt-3 text-sm text-muted-foreground">
          <div>
            <dt className="inline font-medium text-foreground">Finds: </dt>
            <dd className="inline">{dork.description ?? guide.finds}</dd>
          </div>
          <div>
            <dt className="inline font-medium text-foreground">Watch out for: </dt>
            <dd className="inline">{guide.falsePositives}</dd>
          </div>
          {collection && (
            <div>
              <dt className="inline font-medium text-foreground">Source: </dt>
              <dd className="inline">
                <a href={dork.ref ?? collection.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary">
                  {collection.name}
                </a>
                {dork.date && `, published ${dork.date}`}
                {dork.added && `, added ${dork.added}`}
              </dd>
            </div>
          )}
        </dl>
      )}
    </li>
  )
}

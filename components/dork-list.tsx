"use client"

import { useMemo, useState } from "react"
import { ArrowRight } from "lucide-react"
import { toast } from "sonner"
import { DorkRow } from "@/components/dork-row"
import { Button } from "@/components/ui/button"
import { getSearchLink } from "@/lib/dorks/platforms"
import { renderDork } from "@/lib/dorks/target"
import type { DorkItem, Target } from "@/lib/dorks/types"
import { clearChecked, setChecked, useCheckedDorks, useSavedDorks, useWebEngine } from "@/lib/storage"

const PAGE_SIZE = 50

/** Give it a `key` that changes with the filters, so a new result set starts at the first page. */
export function DorkList({ dorks, target = null }: { dorks: DorkItem[]; target?: Target | null }) {
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [hideChecked, setHideChecked] = useState(false)
  const engine = useWebEngine()
  const saved = useSavedDorks()
  const savedIds = useMemo(() => new Set(saved.map((item) => item.id)), [saved])
  const allChecked = useCheckedDorks()
  const domain = target?.domain
  const checkedIds = useMemo(() => new Set(domain ? allChecked[domain] : []), [allChecked, domain])

  const left = useMemo(() => dorks.filter((dork) => !checkedIds.has(dork.id)), [dorks, checkedIds])
  const shown = target && hideChecked ? left : dorks

  const mark = (id: string, checked: boolean) => {
    if (domain && !setChecked(domain, id, checked)) toast.error("Your browser refused to store this. Its storage may be full.")
  }

  const openNext = () => {
    const [next] = left
    if (!next) return
    window.open(getSearchLink(renderDork(next, target), next.platform, engine).url, "_blank", "noopener,noreferrer")
    mark(next.id, true)
  }

  return (
    <div className="space-y-6">
      {target && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-border bg-card p-3 text-sm">
          <Button size="sm" onClick={openNext} disabled={left.length === 0}>
            Open next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <span className="text-muted-foreground">
            {(dorks.length - left.length).toLocaleString("en")} of {dorks.length.toLocaleString("en")} checked for {target.domain}
          </span>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={hideChecked}
              onChange={(e) => setHideChecked(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Hide checked
          </label>
          {checkedIds.size > 0 && (
            <button type="button" onClick={() => clearChecked(target.domain)} className="text-muted-foreground hover:text-foreground">
              Start over
            </button>
          )}
        </div>
      )}
      <ul className="space-y-3">
        {shown.slice(0, visible).map((dork) => (
          <DorkRow
            key={dork.id}
            dork={dork}
            target={target}
            engine={engine}
            saved={savedIds.has(dork.id)}
            checked={checkedIds.has(dork.id)}
            onCheck={target ? (checked) => mark(dork.id, checked) : undefined}
          />
        ))}
      </ul>
      {shown.length === 0 && <p className="py-8 text-center text-muted-foreground">You have checked every dork in this list.</p>}
      {shown.length > visible && (
        <div className="text-center">
          <Button variant="outline" onClick={() => setVisible(visible + PAGE_SIZE)}>
            Show more ({(shown.length - visible).toLocaleString("en")} left)
          </Button>
        </div>
      )}
    </div>
  )
}

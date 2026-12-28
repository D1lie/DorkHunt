"use client"

import { Target as TargetIcon, X } from "lucide-react"
import { EngineSelect } from "@/components/engine-select"
import { ProgramPicker } from "@/components/program-picker"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { hostsInside, isValidOrg, MAX_EXCLUSIONS } from "@/lib/dorks/target"
import type { Category } from "@/lib/dorks/types"
import { addRecentTarget, updateTarget, useRecentTargets, useTarget } from "@/lib/storage"
import { cn } from "@/lib/utils"

interface DorkSearchSidebarProps {
  categories: { name: Category; count: number }[]
  category: Category | null
  onCategoryChange: (category: Category | null) => void
  onReset: () => void
}

const heading = "text-sm font-semibold uppercase tracking-wider text-muted-foreground/80"

export function DorkSearchSidebar({
  categories,
  category,
  onCategoryChange,
  onReset,
}: DorkSearchSidebarProps) {
  const recentTargets = useRecentTargets()
  const { form, target } = useTarget()
  const { domain, org, exclude, program } = form
  const excluded = target ? hostsInside(target.domain, [...exclude.split(/[\s,]+/), ...(program?.out ?? [])]).length : 0
  const orgName = org.trim().replace(/^@/, "")

  // Only once typing is finished, so "acme.co" is not remembered on the way to "acme.com".
  const rememberTarget = () => target && addRecentTarget(target.domain)

  return (
    <div className="w-full space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-2">
          <TargetIcon className="h-4 w-4 text-primary" />
          <h3 className={heading}>Target</h3>
        </div>
        <div className="space-y-2">
          <ProgramPicker />
          <div className="flex items-center gap-1">
            <Input
              aria-label="Target domain"
              placeholder="example.com"
              value={domain}
              onChange={(e) => updateTarget({ domain: e.target.value })}
              onBlur={rememberTarget}
              onKeyDown={(e) => e.key === "Enter" && rememberTarget()}
            />
            {domain && (
              <Button size="sm" variant="ghost" className="px-2" onClick={() => updateTarget({ domain: "" })} aria-label="Clear target">
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          {domain.trim() && !target && <p className="text-xs text-yellow-500">Enter a full domain, like example.com.</p>}

          <Input
            aria-label="GitHub organization (optional)"
            placeholder="GitHub org (optional)"
            value={org}
            onChange={(e) => updateTarget({ org: e.target.value })}
          />
          {orgName && !isValidOrg(orgName) && (
            <p className="text-xs text-yellow-500">Use the name from github.com/name.</p>
          )}
          {orgName && isValidOrg(orgName) && !target && (
            <p className="text-xs text-yellow-500">Add a target domain to use this.</p>
          )}

          <Input
            aria-label="Out-of-scope hosts (optional)"
            placeholder="Out of scope, e.g. blog.example.com"
            value={exclude}
            onChange={(e) => updateTarget({ exclude: e.target.value })}
          />
          {excluded > 0 && (
            <p className="text-xs text-muted-foreground">
              {excluded > MAX_EXCLUSIONS
                ? `Leaving out the first ${MAX_EXCLUSIONS} of ${excluded} out-of-scope hosts, because search engines cut off longer queries.`
                : `Leaving out ${excluded} out-of-scope ${excluded === 1 ? "host" : "hosts"}, except on GitHub.`}
            </p>
          )}

          {recentTargets.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-xs text-muted-foreground">Recent targets</p>
              <div className="flex flex-wrap gap-1.5">
                {recentTargets.map((recent) => (
                  <button key={recent} type="button" onClick={() => updateTarget({ domain: recent })}>
                    <Badge variant="outline" className="hover:border-primary/30 hover:bg-primary/10">
                      {recent}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div>
        <h3 className={cn(heading, "mb-3")}>Web engine</h3>
        <EngineSelect className="w-full" />
      </div>

      <div>
        <h3 className={cn(heading, "mb-3")}>Category</h3>
        <div className="space-y-1">
          <CategoryButton label="All Categories" selected={category === null} onClick={() => onCategoryChange(null)} />
          {categories.map(({ name, count }) => (
            <CategoryButton
              key={name}
              label={name}
              count={count}
              selected={category === name}
              onClick={() => onCategoryChange(category === name ? null : name)}
            />
          ))}
        </div>
      </div>

      <Button variant="outline" size="sm" onClick={onReset} className="w-full">
        Reset All Filters
      </Button>
    </div>
  )
}

interface CategoryButtonProps {
  label: string
  count?: number
  selected: boolean
  onClick: () => void
}

function CategoryButton({ label, count, selected, onClick }: CategoryButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-center justify-between gap-2 rounded-md px-3 py-2.5 text-left text-sm font-medium transition-colors",
        selected ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"
      )}
    >
      <span>{label}</span>
      {count !== undefined && <span className="text-xs opacity-70">{count}</span>}
    </button>
  )
}

"use client"

import { ENGINES, isWebEngine, WEB_ENGINES } from "@/lib/dorks/platforms"
import { setWebEngine, useWebEngine } from "@/lib/storage"
import { cn } from "@/lib/utils"

/** Picks the engine that opens web dorks. Dorks for other platforms always open on their own site. */
export function EngineSelect({ className }: { className?: string }) {
  const engine = useWebEngine()
  return (
    <select
      aria-label="Search engine for web dorks"
      value={engine}
      onChange={(e) => isWebEngine(e.target.value) && setWebEngine(e.target.value)}
      className={cn(
        "h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      {WEB_ENGINES.map((id) => (
        <option key={id} value={id}>
          {ENGINES[id].label}
        </option>
      ))}
    </select>
  )
}

"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { toItem } from "@/lib/dorks/items"
import type { Dork, DorkItem, Platform } from "@/lib/dorks/types"

interface GenerateOptions {
  query: string
  platform?: Platform
  hasTarget: boolean
}

/** AI generation state: results, errors and the time until the next allowed request. */
export function useDorkGenerator() {
  const [items, setItems] = useState<DorkItem[]>([])
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [remaining, setRemaining] = useState<number | null>(null)
  const [resetAt, setResetAt] = useState<number | null>(null)
  const [now, setNow] = useState(0)

  useEffect(() => {
    if (resetAt === null) return
    const id = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= resetAt) {
        setResetAt(null)
        setRemaining(null)
      }
    }, 1000)
    return () => clearInterval(id)
  }, [resetAt])

  const secondsLeft = remaining === 0 && resetAt !== null ? Math.max(1, Math.ceil((resetAt - now) / 1000)) : null

  async function generate(options: GenerateOptions): Promise<boolean> {
    if (options.query.trim().length < 3) {
      toast.error("Describe what you want to find in at least 3 characters")
      return false
    }
    setGenerating(true)
    setError(null)
    try {
      const response = await fetch("/api/generate-dorks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options),
      })
      const data = await response.json().catch(() => null)
      if (typeof data?.remaining === "number") {
        setNow(Date.now())
        setRemaining(data.remaining)
        setResetAt(data.resetAt)
      }
      if (!response.ok || !data?.success) {
        setError(data?.error ?? "AI generation failed. Try again in a moment.")
        return false
      }
      const generated = (data.dorks as Dork[]).map((dork) => toItem(dork, "generated"))
      setItems(generated)
      toast.success(`Generated ${generated.length} dorks`)
      return true
    } catch {
      setError("Could not reach the server. Check your connection and try again.")
      return false
    } finally {
      setGenerating(false)
    }
  }

  function clear() {
    setItems([])
    setError(null)
  }

  return { items, generating, error, remaining, secondsLeft, generate, clear, dismissError: () => setError(null) }
}

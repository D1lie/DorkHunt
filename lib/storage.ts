"use client"

import { useMemo } from "react"
import { dorkFromText } from "@/lib/dorks/classify"
import { dorkId, toItem } from "@/lib/dorks/items"
import { isWebEngine, type WebEngine } from "@/lib/dorks/platforms"
import { parseTarget } from "@/lib/dorks/target"
import type { Dork, DorkItem } from "@/lib/dorks/types"
import { dorkSchema } from "@/lib/dorks/validate"
import { createLocalStore } from "@/lib/local-store"
import type { Program } from "@/lib/programs/scope"

/** Reads saved dorks, upgrading the plain { dork: "text" } entries of version 1. */
export function parseSavedDorks(raw: unknown): DorkItem[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((entry) => {
    if (typeof entry?.dork === "string") return [toItem(dorkFromText(entry.dork), "saved")]
    const { query, platform, category, severity, scope, description } = entry ?? {}
    const result = dorkSchema.safeParse({ query, platform, category, severity, scope, description })
    return result.success ? [toItem(result.data, "saved")] : []
  })
}

const isStringArray = (raw: unknown): raw is string[] => Array.isArray(raw) && raw.every((x) => typeof x === "string")

const savedStore = createLocalStore<DorkItem[]>("dorkhunt_saved", [], parseSavedDorks)
const targetsStore = createLocalStore<string[]>("dorkhunt_recent_targets", [], (raw) => (isStringArray(raw) ? raw : []))
// Version 1 stored the engine as bare text, which is not JSON and falls back to Google.
const engineStore = createLocalStore<WebEngine>("dorkhunt_preferred_engine", "google", (raw) =>
  isWebEngine(raw) ? raw : "google"
)
const onboardingStore = createLocalStore<boolean>("dorkhunt_onboarding_seen", false, (raw) => raw === true)

export const useSavedDorks = savedStore.use
export const useRecentTargets = targetsStore.use
export const useWebEngine = engineStore.use
export const setWebEngine = engineStore.set
export const useOnboardingSeen = onboardingStore.use
export const markOnboardingSeen = () => onboardingStore.set(true)

export function saveDorks(dorks: Dork[]): boolean {
  const saved = new Map(savedStore.get().map((item) => [item.id, item]))
  for (const dork of dorks) if (!saved.has(dorkId(dork))) saved.set(dorkId(dork), toItem(dork, "saved"))
  return savedStore.set([...saved.values()])
}

export function removeSavedDork(id: string): boolean {
  return savedStore.set(savedStore.get().filter((item) => item.id !== id))
}

export function addRecentTarget(domain: string): void {
  targetsStore.set([domain, ...targetsStore.get().filter((item) => item !== domain)].slice(0, 5))
}

export function clearRecentTargets(): void {
  targetsStore.set([])
}

export interface TargetForm {
  domain: string
  org: string
  /** Out-of-scope hosts typed by the user. */
  exclude: string
  program: Program | null
}

const EMPTY_TARGET: TargetForm = { domain: "", org: "", exclude: "", program: null }

function parseTargetForm(raw: unknown): TargetForm {
  const { domain, org, exclude, program } = (raw ?? {}) as Record<string, unknown>
  const text = (value: unknown) => (typeof value === "string" ? value : "")
  const saved = program as Program | null | undefined
  const usable = typeof saved?.name === "string" && typeof saved.url === "string" && isStringArray(saved.targets)
  return {
    domain: text(domain),
    org: text(org),
    exclude: text(exclude),
    program: usable ? { ...saved, out: isStringArray(saved.out) ? saved.out : undefined } : null,
  }
}

const targetFormStore = createLocalStore<TargetForm>("dorkhunt_target", EMPTY_TARGET, parseTargetForm, { keepUnstored: true })

export const updateTarget = (change: Partial<TargetForm>) => targetFormStore.set({ ...targetFormStore.get(), ...change })
export const clearTarget = () => targetFormStore.set(EMPTY_TARGET)

/** The target every page shares, with the exclusions of the chosen program and the user's own. */
export function useTarget() {
  const form = targetFormStore.use()
  const target = useMemo(
    () => parseTarget(form.domain, form.org, [...form.exclude.split(/[\s,]+/), ...(form.program?.out ?? [])]),
    [form]
  )
  return { form, target }
}

const MAX_CHECKED_TARGETS = 20

/** Ids of the dorks already opened, per target domain. The latest target is last. */
const checkedStore = createLocalStore<Record<string, string[]>>("dorkhunt_checked", {}, (raw) =>
  typeof raw === "object" && raw !== null && !Array.isArray(raw)
    ? Object.fromEntries(Object.entries(raw).filter((entry): entry is [string, string[]] => isStringArray(entry[1])))
    : {}
)

export const useCheckedDorks = checkedStore.use

export function setChecked(domain: string, id: string, checked: boolean): boolean {
  const { [domain]: current = [], ...others } = checkedStore.get()
  if (current.includes(id) === checked) return true
  const ids = checked ? [...current, id] : current.filter((item) => item !== id)
  const kept = Object.entries(others).slice(-(MAX_CHECKED_TARGETS - 1))
  return checkedStore.set(Object.fromEntries([...kept, ...(ids.length > 0 ? [[domain, ids] as const] : [])]))
}

export function clearChecked(domain: string): boolean {
  return checkedStore.set(Object.fromEntries(Object.entries(checkedStore.get()).filter(([name]) => name !== domain)))
}

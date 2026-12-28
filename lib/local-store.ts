"use client"

import { useSyncExternalStore } from "react"

/**
 * A localStorage value that every component using it sees change, including in other tabs.
 * With `keepUnstored`, a value the browser refuses to store still works until the page closes.
 */
export function createLocalStore<T>(key: string, fallback: T, parse: (raw: unknown) => T, { keepUnstored = false } = {}) {
  const listeners = new Set<() => void>()
  let cachedRaw: string | null = null
  let cachedValue = fallback
  /** Holds the value for this visit when the browser refuses to store it. */
  let unstored: { value: T } | null = null

  function get(): T {
    if (typeof window === "undefined") return fallback
    if (unstored) return unstored.value
    try {
      const raw = localStorage.getItem(key)
      if (raw !== cachedRaw) {
        cachedRaw = raw
        cachedValue = raw === null ? fallback : parse(JSON.parse(raw))
      }
    } catch {
      cachedValue = fallback
    }
    return cachedValue
  }

  /** Returns false when the browser refuses to store the value, for example when it is full. */
  function set(value: T): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      unstored = null
    } catch {
      if (!keepUnstored) return false
      unstored = { value }
    }
    listeners.forEach((listener) => listener())
    return true
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    window.addEventListener("storage", listener)
    return () => {
      listeners.delete(listener)
      window.removeEventListener("storage", listener)
    }
  }

  return { get, set, use: () => useSyncExternalStore(subscribe, get, () => fallback) }
}

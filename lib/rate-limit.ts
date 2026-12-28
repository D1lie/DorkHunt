// Limits live in memory, so each server instance counts separately. That is enough to stop
// one visitor from draining the AI quota, but it is not an exact limit across instances.
const WINDOW_MS = 60_000
const PER_CLIENT = 3
const GLOBAL = 35 // Just under the 40 requests a minute the AI provider allows.
const MAX_CLIENTS = 10_000

interface Bucket {
  count: number
  resetAt: number
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: number
  /** True when everyone together, not this client, used up the limit. */
  globalLimited: boolean
}

export class RateLimiter {
  private clients = new Map<string, Bucket>()
  private global: Bucket = { count: 0, resetAt: 0 }

  check(client: string, now = Date.now()): RateLimitResult {
    if (now >= this.global.resetAt) this.global = { count: 0, resetAt: now + WINDOW_MS }
    if (this.clients.size >= MAX_CLIENTS) this.prune(now)

    let bucket = this.clients.get(client)
    if (!bucket || now >= bucket.resetAt) bucket = { count: 0, resetAt: now + WINDOW_MS }

    if (bucket.count >= PER_CLIENT) {
      return { allowed: false, remaining: 0, resetAt: bucket.resetAt, globalLimited: false }
    }
    if (this.global.count >= GLOBAL) {
      return { allowed: false, remaining: 0, resetAt: this.global.resetAt, globalLimited: true }
    }

    bucket.count++
    this.global.count++
    this.clients.set(client, bucket)
    return { allowed: true, remaining: PER_CLIENT - bucket.count, resetAt: bucket.resetAt, globalLimited: false }
  }

  private prune(now: number) {
    for (const [client, bucket] of this.clients) if (now >= bucket.resetAt) this.clients.delete(client)
  }
}

/**
 * Identifies the caller by the one header the hosting platform sets itself.
 * Visitors can send any X-Forwarded-For they like, so it is never used on its own.
 * Without a trusted header, every caller shares one limit.
 */
export function getClientId(headers: Headers, trustedHeader = process.env.TRUSTED_IP_HEADER): string {
  return (trustedHeader && headers.get(trustedHeader)?.trim()) || "shared"
}

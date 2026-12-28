import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { AiError } from "@/lib/ai/errors"
import { generateDorks } from "@/lib/ai/generate"
import { PLATFORMS } from "@/lib/dorks/types"
import { getClientId, RateLimiter } from "@/lib/rate-limit"

export const maxDuration = 26

const requestSchema = z.object({
  query: z.string().trim().min(3, "Describe what you want to find in at least 3 characters.").max(500, "That request is too long."),
  platform: z.enum(PLATFORMS).optional(),
  hasTarget: z.boolean().default(false),
  count: z.number().int().min(1).max(15).default(10),
})

const limiter = new RateLimiter()

function fail(status: number, code: string, error: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ success: false, code, error, retryable: false, ...extra }, { status })
}

export async function POST(request: NextRequest) {
  const body = requestSchema.safeParse(await request.json().catch(() => null))
  if (!body.success) {
    return fail(400, "VALIDATION_ERROR", body.error.issues[0]?.message ?? "Invalid request.")
  }

  const limit = limiter.check(getClientId(request.headers))
  if (!limit.allowed) {
    const retryAfter = Math.max(1, Math.ceil((limit.resetAt - Date.now()) / 1000))
    const message = limit.globalLimited
      ? "Too many people are generating dorks right now. Try again shortly."
      : "You have used all your generations for this minute."
    const response = fail(429, "RATE_LIMIT_EXCEEDED", message, { retryAfter, resetAt: limit.resetAt, remaining: 0, retryable: true })
    response.headers.set("Retry-After", String(retryAfter))
    return response
  }

  const usage = { remaining: limit.remaining, resetAt: limit.resetAt }
  try {
    const dorks = await generateDorks(body.data)
    return NextResponse.json({ success: true, dorks, count: dorks.length, ...usage })
  } catch (error) {
    if (error instanceof AiError) return fail(error.status, error.code, error.message, { ...usage, retryable: error.retryable })
    console.error("[generate-dorks]", error)
    return fail(500, "UNKNOWN_ERROR", "Something went wrong. Try again.", { ...usage, retryable: true })
  }
}

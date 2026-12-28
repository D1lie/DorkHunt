import { APIConnectionTimeoutError } from "openai"

export type AiErrorCode =
  | "AI_NOT_CONFIGURED"
  | "AI_AUTH_FAILED"
  | "AI_RATE_LIMIT"
  | "AI_MODEL_UNAVAILABLE"
  | "AI_TIMEOUT"
  | "AI_BAD_OUTPUT"
  | "AI_UNAVAILABLE"

const DETAILS: Record<AiErrorCode, { message: string; status: number; retryable: boolean }> = {
  AI_NOT_CONFIGURED: { message: "AI generation is not set up on this server.", status: 503, retryable: false },
  AI_AUTH_FAILED: { message: "The AI provider rejected this server's API key.", status: 502, retryable: false },
  AI_RATE_LIMIT: { message: "The AI provider is busy. Wait a moment and try again.", status: 503, retryable: true },
  AI_MODEL_UNAVAILABLE: { message: "The configured AI model is no longer available.", status: 502, retryable: false },
  AI_TIMEOUT: { message: "The AI took too long to answer. Try again.", status: 504, retryable: true },
  AI_BAD_OUTPUT: { message: "The AI did not return any valid dorks. Try rephrasing your request.", status: 502, retryable: true },
  AI_UNAVAILABLE: { message: "AI generation failed. Try again in a moment.", status: 502, retryable: true },
}

export class AiError extends Error {
  readonly status: number
  readonly retryable: boolean

  constructor(readonly code: AiErrorCode, options?: ErrorOptions) {
    super(DETAILS[code].message, options)
    this.name = "AiError"
    this.status = DETAILS[code].status
    this.retryable = DETAILS[code].retryable
  }
}

/** Maps a provider failure to a code, using the HTTP status rather than the message text. */
export function toAiError(error: unknown): AiError {
  if (error instanceof AiError) return error
  const status = (error as { status?: unknown } | null)?.status
  let code: AiErrorCode = "AI_UNAVAILABLE"
  if (status === 401 || status === 403) code = "AI_AUTH_FAILED"
  else if (status === 402 || status === 429) code = "AI_RATE_LIMIT"
  else if (status === 404 || status === 410) code = "AI_MODEL_UNAVAILABLE"
  else if (status === 408 || error instanceof APIConnectionTimeoutError) code = "AI_TIMEOUT"
  return new AiError(code, { cause: error })
}

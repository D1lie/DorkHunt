import OpenAI from "openai"
import type { Dork } from "@/lib/dorks/types"
import { getProviders, type AiProvider } from "./config"
import { AiError, toAiError } from "./errors"
import { buildMessages, parseDorks, type GenerateInput } from "./prompt"

// Both attempts together must finish inside the route's maxDuration.
const ATTEMPT_TIMEOUT_MS = 12_000

export type Complete = (provider: AiProvider, input: GenerateInput) => Promise<string>

const complete: Complete = async ({ baseURL, apiKey, model, extraBody }, input) => {
  const client = new OpenAI({ baseURL, apiKey, timeout: ATTEMPT_TIMEOUT_MS, maxRetries: 0 })
  const response = await client.chat.completions.create({
    model,
    messages: buildMessages(input),
    temperature: 0.6,
    max_tokens: 2000,
    ...extraBody,
  })
  return response.choices[0]?.message?.content ?? ""
}

/** Tries each provider in turn and returns the first usable answer. */
export async function generateDorks(
  input: GenerateInput,
  providers: AiProvider[] = getProviders(),
  run: Complete = complete
): Promise<Dork[]> {
  let failure = new AiError("AI_NOT_CONFIGURED")
  for (const provider of providers) {
    try {
      const dorks = parseDorks(await run(provider, input), input)
      if (dorks.length > 0) return dorks
      failure = new AiError("AI_BAD_OUTPUT")
    } catch (error) {
      failure = toAiError(error)
    }
    const cause = failure.cause instanceof Error ? failure.cause.message : failure.message
    console.warn(`[ai] ${provider.model} failed: ${failure.code} (${cause})`)
  }
  throw failure
}

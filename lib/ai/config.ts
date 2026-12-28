export interface AiProvider {
  baseURL: string
  apiKey: string
  model: string
  /** Provider-specific request fields. */
  extraBody?: Record<string, unknown>
}

const NVIDIA_URL = "https://integrate.api.nvidia.com/v1"
// Two different models, so one that is retired or overloaded does not take the feature down.
const DEFAULT_MODEL = "nvidia/nemotron-3.5-super-vl-120b-a12b"
const DEFAULT_FALLBACK_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b"

// Reasoning models on NVIDIA think for longer than a visitor will wait. Other services may reject this field.
const NVIDIA_EXTRA = { chat_template_kwargs: { enable_thinking: false } }

function provider(baseURL: string, apiKey: string, model: string): AiProvider {
  return { baseURL, apiKey, model, ...(baseURL === NVIDIA_URL && { extraBody: NVIDIA_EXTRA }) }
}

type Env = Record<string, string | undefined>

/**
 * Providers in the order to try them. Any OpenAI-compatible API works.
 * NVIDIA_API_KEY and NVIDIA_API_KEY_FALLBACK are the names older versions used.
 */
export function getProviders(env: Env = process.env): AiProvider[] {
  const baseURL = env.AI_BASE_URL || NVIDIA_URL
  const primaryKey = env.AI_API_KEY || env.NVIDIA_API_KEY
  const fallbackKey = env.AI_FALLBACK_API_KEY || env.NVIDIA_API_KEY_FALLBACK
  const fallbackURL = env.AI_FALLBACK_BASE_URL || baseURL
  // The default model names only exist on NVIDIA, so other providers must name their own.
  const model = env.AI_MODEL || (baseURL === NVIDIA_URL ? DEFAULT_MODEL : undefined)
  const fallbackModel = env.AI_FALLBACK_MODEL || (fallbackURL === NVIDIA_URL ? DEFAULT_FALLBACK_MODEL : undefined)

  const providers: AiProvider[] = []
  if (primaryKey && model) providers.push(provider(baseURL, primaryKey, model))
  // The primary key can be reused only when the fallback is on the same service.
  const reusableKey = fallbackURL === baseURL ? primaryKey : undefined
  const apiKey = fallbackKey || reusableKey
  if (apiKey && fallbackModel) providers.push(provider(fallbackURL, apiKey, fallbackModel))
  return providers
}

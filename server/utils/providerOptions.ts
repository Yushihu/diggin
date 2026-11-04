import type {
  CreateProviderOptions,
  UpdateProviderOptions,
  ProviderType,
} from '../../shared/types/config'

export function parseProviderOptions(
  body: unknown,
  requireApiKey: true,
): CreateProviderOptions
export function parseProviderOptions(
  body: unknown,
  requireApiKey?: false,
): UpdateProviderOptions
export function parseProviderOptions(
  body: unknown,
  requireApiKey = false,
): CreateProviderOptions | UpdateProviderOptions {
  if (!isRecord(body)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid provider configuration',
    })
  }

  const id = typeof body.id === 'string' ? body.id.trim() : ''
  const model = typeof body.model === 'string' ? body.model.trim() : ''
  const url = typeof body.url === 'string' ? body.url.trim() : ''
  const apiKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : ''
  if (
    !id ||
    !model ||
    !url ||
    !isProviderType(body.type) ||
    (body.apiKey !== undefined && typeof body.apiKey !== 'string')
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid provider configuration',
    })
  }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(url)
  } catch {
    throw createError({
      statusCode: 400,
      statusMessage: 'Provider URL must be a valid HTTP(S) URL',
    })
  }
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Provider URL must be a valid HTTP(S) URL',
    })
  }

  const options = { id, type: body.type, model, url }
  if (requireApiKey) {
    if (!apiKey) {
      throw createError({
        statusCode: 400,
        statusMessage: 'API key is required',
      })
    }
    return { ...options, apiKey }
  }

  return { ...options, ...(body.apiKey === undefined ? {} : { apiKey }) }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isProviderType(value: unknown): value is ProviderType {
  return value === 'openai' || value === 'anthropic'
}

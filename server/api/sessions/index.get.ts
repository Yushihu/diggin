import { SearchSessionsOptions } from "~~/shared/types/session"

export default defineEventHandler(
  async (event): Promise<SearchSessionsResponse> => {
    const query: SearchSessionsOptions = getQuery(event)
    const sourceMessageId = getQueryValue(query.sourceMessageId)
    const options: SearchSessionsOptions = {
      sourceMessageId: sourceMessageId === '' ? null : sourceMessageId,
      limit: getOptionalInteger(query.limit, 'limit'),
      offset: getOptionalInteger(query.offset, 'offset'),
    }

    const sessions = await withTransaction(event, () => {
      const sessionService = event.context.injector.resolve(sessionServiceToken)
      return sessionService.searchSessions(options).sessions
    })
    return { sessions }
  },
)

function getQueryValue(value: unknown): string | undefined {
  if (Array.isArray(value)) {
    const firstValue = value[0]
    return getQueryValue(firstValue)
  }
  if (value == null) {
    return undefined
  }
  if (typeof value !== 'string' && typeof value !== 'number') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid query parameter',
    })
  }
  return String(value)
}

function getOptionalInteger(value: unknown, name: string): number | undefined {
  const rawValue = getQueryValue(value)
  if (rawValue === undefined) {
    return undefined
  }

  const parsed = Number(rawValue)
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw createError({
      statusCode: 400,
      statusMessage: `Invalid ${name}`,
    })
  }
  return parsed
}

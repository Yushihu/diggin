export default defineEventHandler(async (event): Promise<FetchMessagesResponse> => {
  const sessionId = getRouterParam(event, 'id')

  if (!sessionId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing sessionId',
    })
  }

  const query: FetchMessagesOptions = getQuery(event)
  const rawLimit = query.limit
  const rawOffset = query.offset

  const limit = Number(Array.isArray(rawLimit) ? rawLimit[0] : rawLimit ?? 50)
  const offset = Number(Array.isArray(rawOffset) ? rawOffset[0] : rawOffset ?? 0)
  if (!Number.isFinite(limit)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid limit',
    })
  }
  if (!Number.isFinite(offset)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid offset',
    })
  }

  const messages = await withTransaction(event, () => {
    const sessionService = event.context.injector.resolve(sessionServiceToken)
    return sessionService.getMessages({
      sessionId,
      limit,
      offset,
    }).messages
  })

  return { messages }
})

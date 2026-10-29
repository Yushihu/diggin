export default defineEventHandler(async (event): Promise<FetchMessagesResponse> => {
  const sessionId = getRouterParam(event, 'id')

  if (!sessionId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing sessionId',
    })
  }

  const query = getQuery(event)
  const rawLimit = query.limit
  const rawOffset = query.offset

  const limit = Number(Array.isArray(rawLimit) ? rawLimit[0] : rawLimit ?? 50)
  const offset = Number(Array.isArray(rawOffset) ? rawOffset[0] : rawOffset ?? 0)

  const messages = await withTransaction(event, () => {
    const sessionService = event.context.injector.resolve(sessionServiceToken)
    return sessionService.getMessages({
      sessionId,
      limit: Number.isFinite(limit) ? limit : 50,
      offset: Number.isFinite(offset) ? offset : 0,
    }).messages
  })

  return { messages }
})

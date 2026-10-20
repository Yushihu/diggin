// get information of the session
export default defineEventHandler(async (event): Promise<GetSessionResponse> => {
  // ... Do whatever you want here
  const sessionId = getRouterParam(event, 'id')
  if (!sessionId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing sessionId',
    })
  }
  const session = await withTransaction(event, () => {
    const sessionService = event.context.injector.resolve(sessionServiceToken)
    const result = sessionService.getSession({ sessionId })
    return result.session
  })
  return { session }
})
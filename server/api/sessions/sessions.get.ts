export default defineEventHandler(async (event): Promise<SearchSessionsResponse> => {
  const body = await readBody<SearchSessionsOptions>(event)
  const sessions = await withTransaction(event, () => {
    const sessionService = event.context.injector.resolve(sessionServiceToken)
    return sessionService.searchSessions(body).sessions
  })
  return { sessions }
})

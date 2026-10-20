// create a new session
export default defineEventHandler(async (event) => {
  const body = await readBody<CreateSessionOptions>(event)
  const session = await withTransaction(event, () => {
    const sessionService = event.context.injector.resolve(sessionServiceToken)
    const result = sessionService.createSession(body)
    return result.session
  })

  return { session }
})

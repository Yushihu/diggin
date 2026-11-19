import { createUIMessageStreamResponse, toUIMessageStream } from 'ai'

export default defineEventHandler(async (event) => {
  const sessionId = getRouterParam(event, 'id')

  if (!sessionId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing sessionId',
    })
  }

  const options: ChatRequestBody = await readBody(event)
  const sessionService = event.context.injector.resolve(sessionServiceToken)
  const { result, assistantMessageId } = await sessionService.chat({
    sessionId,
    ...options,
  })
  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      generateMessageId: () => assistantMessageId,
    }),
  })
})

// create a new session

import { Injector } from 'typed-inject'

export default defineEventHandler(async (event) => {
  const body = await readBody<CreateSessionOptions>(event)
  const injector: Injector = event.context.injector

  return { session }
})

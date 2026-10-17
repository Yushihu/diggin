import { createInjector } from 'typed-inject'
import { db } from '../db/db'
import { SessionService } from '../services/SessionService'

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', (event) => {
    event.context.injector = createInjector().provideValue(DB, db)
    const ij = createInjector().provideValue(DB, db)
  })
})

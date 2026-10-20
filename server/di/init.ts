
import { createInjector } from 'typed-inject'
import { db } from '../db/db'
import { SessionService } from '../services/SessionService'

export function buildInjector() {
  return createInjector()
  .provideValue(dbToken, db)
  .provideClass(sessionServiceToken, SessionService)
}

export type AppInjector = ReturnType<typeof buildInjector>

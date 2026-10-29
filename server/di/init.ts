
import { createInjector } from 'typed-inject'
import { db } from '../db/db'
import { SessionService } from '../services/SessionService'
import { AiConfigService } from '../services/AiConfigService'

export function buildInjector() {
  return createInjector()
  .provideValue(dbToken, db)
  .provideClass(aiConfigServiceToken, AiConfigService)
  .provideClass(sessionServiceToken, SessionService)
}

export type AppInjector = ReturnType<typeof buildInjector>

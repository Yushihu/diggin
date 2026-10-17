import { Injector } from 'typed-inject'
import type { H3Event } from 'h3'
import { SqlClient } from '../db/db'

export function provideValue(event: H3Event, key: string, value: any): void {
  event.context.injector = event.context.injector.provideValue(key, value)
}

export function getInjector(event: H3Event): Injector<{ DB: SqlClient }> {
  return event.context.injector
}

export function withTransaction(event: H3Event): void {
  const db = getInjector(event).resolve(DB)
  db.transaction((tx) => {
    provideValue(event, TX, tx)
  })
}

import type { H3Event } from 'h3'
import { SqlClient } from '../types/db'
import { AnyARecord } from 'node:dns'


export function withTransaction<T>(event: H3Event, fn: () => T extends Promise<any> ? never : T): T {
  const pre = event.context.injector
  const db = pre.resolve(dbToken)
  try {
    return db.transaction((tx) => {
      event.context.injector = pre.provideValue(dbToken, tx as unknown as SqlClient)
      return fn()
    })
  } finally {
    event.context.injector = pre
  }
}

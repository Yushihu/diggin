import Database from 'better-sqlite3'
import { EmptyRelations } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { SQLiteAsyncTransaction } from 'drizzle-orm/sqlite-core'

export const db = drizzle(process.env.DB_FILE_NAME!)

export type SqlClient = typeof db
export type SqlTransaction = SQLiteAsyncTransaction<
  'sync',
  Database.RunResult,
  EmptyRelations
>

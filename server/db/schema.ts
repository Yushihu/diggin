import { defineRelations } from 'drizzle-orm'
import type { ModelMessage } from 'ai'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core'
import type { ProviderType } from '../../shared/types/config'

export type SourceSelection = {
  start: number
  end: number
  text: string
}

export type ContextMessage = ModelMessage

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  // userId: text('userId').notNull(),
  sourceMessageId: text('sourceMessageId').references(
    (): AnySQLiteColumn => messages.id,
    { onDelete: 'cascade' },
  ),
  sources: text('sources', { mode: 'json' }).$type<SessionMessageSource[]>(),
  createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull(),
  contextMessages: text('contextMessages', { mode: 'json' }).$type<
    ContextMessage[]
  >(),
  systemPrompt: text('systemPrompt')
})

export const messages = sqliteTable('messages', {
  id: text('id').primaryKey(),
  sessionId: text('sessionId')
    .notNull()
    .references(() => sessions.id, { onDelete: 'cascade' }),
  role: text('role', { enum: ['user', 'assistant', 'system'] }).notNull(),
  content: text('content').notNull(),
  quotations: text('quotations', { mode: 'json' }).$type<string[]>(),
  createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull(),
})

export const toolCalls = sqliteTable('tool_calls', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  messageId: text('messageId')
    .notNull()
    .references(() => messages.id, { onDelete: 'cascade' }),
  toolCallId: text('toolCallId').notNull(),
  toolName: text('toolName').notNull(),
  input: text('input', { mode: 'json' }).notNull().$type<JSONValue>(),
  output: text('output', { mode: 'json' }).$type<JSONValue>(),
  createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull(),
})

export const toolCallsRelations = defineRelations(
  { messages, toolCalls },
  (r) => ({
    messages: {
      toolCalls: r.many.toolCalls(),
    },
    toolCalls: {
      message: r.one.messages({
        from: r.toolCalls.messageId,
        to: r.messages.id,
      }),
    },
  }),
)

export const providers = sqliteTable('ai_providers', {
  id: text('id').primaryKey(),
  type: text('type', { enum: ['openai', 'anthropic'] }).$type<ProviderType>().notNull(),
  model: text('model').notNull(),
  url: text('url').notNull(),
  apiKey: text('apiKey').notNull(),
  createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull(),
})

export type SessionRow = typeof sessions.$inferSelect
export type NewSessionRow = typeof sessions.$inferInsert
export type MessageRow = typeof messages.$inferSelect
export type NewMessageRow = typeof messages.$inferInsert
export type ToolCallRow = typeof toolCalls.$inferSelect
export type NewToolCallRow = typeof toolCalls.$inferInsert
export type ProviderRow = typeof providers.$inferSelect

import type { ModelMessage } from "ai"

export interface Session extends SessionMetadata {
  // userId: string
  createdAt: Date
  updatedAt: Date
  // Persisted via the messages table; not a native SQLite column.
  context?: ModelMessage[]
  sources?: SessionMessageSource[]
  systemPrompt?: string
}

export interface SessionMetadata {
  id: string
  title: string
  selection?: SourceSelection
}

export interface SourceSelection {
  start: number
  end: number
  text: string
}

export interface FetchSessionOptions {
  sessionId: string
}

export interface SearchSessionsOptions {
  sourceMessageId?: string | null
  limit?: number
  offset?: number
}

export interface SearchSessionsResponse {
  sessions: Session[]
}

export interface CreateSessionOptions {
  title?: string
  sources?: SessionMessageSource[]
  contextMessages?: ModelMessage[]
  systemPrompt?: string
}

export interface CreateSessionResponse {
  session: Session
}

export interface GetSessionResponse {
  session: Session
}

export interface DeleteSessionOptions {
  sessionId: string
}

export interface SessionMessageSource {
  sessionId: string
  messageId: string
  content: string
  selection?: SourceSelection
}

export interface SubSession extends SessionMessageSource {
  title: string
}

export interface ChatOptions {
  message: string
  providerId: string
  quotations?: string[]
}

export interface ChatRequestBody extends ChatOptions {
  // Assigned by the client so the persisted row id matches the id useChat holds.
  messageId: string
}

export type PendingInitialMessage = ChatOptions & {
  sessionId: string
}

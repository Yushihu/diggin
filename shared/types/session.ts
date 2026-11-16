import type { ModelMessage } from "ai"

export interface Session {
  id: string
  title: string
  // userId: string
  createdAt: Date
  updatedAt: Date
  // Persisted via the messages table; not a native SQLite column.
  context?: ModelMessage[]
  sources?: SessionMessageSource[]
  systemPrompt?: string
}

export interface FetchSessionOptions {
  sessionId: string
}

export interface SearchSessionsOptions {
  messageId?: string | null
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
  // start: number
  // end: number
  content: string
}

export interface ChatOptions extends ChatRequestBody {}

export interface ChatRequestBody {
  message: string
  providerId: string
  quotations?: string[]
}

export type PendingInitialMessage = ChatOptions & {
  sessionId: string
}

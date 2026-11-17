import type { UIMessage } from 'ai'

export type RoleType = 'user' | 'assistant' | 'system'

export type ChatUIMessage = UIMessage<{
  quotations?: string[]
  subSessions?: SessionMetadata[]
}>

export interface Message {
  id: string
  sessionId: string
  role: RoleType
  content: string
  createdAt: Date
  updatedAt: Date
  toolCalls?: ToolCall[]
  quotations?: string[]
  subSessions?: SessionMetadata[]
}

export interface ToolCall {
  id: number
  messageId: string
  toolName: string
  input: JSONValue
  output: JSONValue
  createdAt: Date
  updatedAt: Date
}

export interface FetchMessagesOptions {
  sessionId: string
  limit?: string
  offset?: string
}

export interface FetchMessagesResponse {
  messages: Message[]
}

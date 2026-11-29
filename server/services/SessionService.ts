import { eq, desc, isNull, and, lte, getTableColumns } from 'drizzle-orm';
import { streamText, type ModelMessage } from 'ai'

import { messages, SessionRow, sessions, toolCalls } from "../db/schema"
import type { SqlClient } from "../types/db"
import { AiConfigService } from './AiConfigService'
import { aiConfigServiceToken, dbToken } from '../utils/tiTokens'
import {
  dumpMessageRow,
  dumpSessionRow,
  dumpToolCallRow,
  toModelMessage,
} from '../utils/converter'

export class SessionService {
  constructor(
    private db: SqlClient,
    private aiConfigService: AiConfigService,
  ) {}

  static inject = [dbToken, aiConfigServiceToken] as const

  createSession(
    options: CreateSessionOptions,
  ) {
    // Implementation for creating a session
    const now = new Date()
    const id = generateId()
    const title = options.title || 'New Session'
    const sources = options.sources?.length ? options.sources : null

    const row: SessionRow = {
      id,
      title,
      createdAt: now,
      updatedAt: now,
      sourceMessageId: sources?.[0]?.messageId ?? null,
      sources,
      contextMessages: options.contextMessages ?? null,
      systemPrompt: options.systemPrompt ?? null,
    }

    this.db.insert(sessions).values(row).run()
    const session = dumpSessionRow(row)

    return { session }
  }

  getSession({
    sessionId,
  }: {
    sessionId: string
  }) {
    // Implementation for retrieving a session
    const row = this.db.select().from(sessions)
      .where(eq(sessions.id, sessionId))
      .get()
    if (!row) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Session not found',
      })
    }
    return { session: dumpSessionRow(row) }
  }

  getMessages({
    sessionId,
    limit,
    offset,
  }: {
    sessionId: string
    limit: number
    offset: number
  }) {
    // Implementation for retrieving messages
    const result = this.db.select({
        message: { ...messages },
        toolCall: { ...toolCalls },
        session: {
          // sources: sessions.sources,
          title: sessions.title,
          id: sessions.id,
          sources: sessions.sources,
        }
      }).from(messages)
      .leftJoin(toolCalls, eq(messages.id, toolCalls.messageId))
      .leftJoin(sessions, eq(messages.id, sessions.sourceMessageId))
      .where(eq(messages.sessionId, sessionId))
      .orderBy(messages.createdAt)
      .limit(limit).offset(offset)
      .all()

    const map = new Map<string, Message>()
    const list: Message[] = []
    for (const { message, toolCall, session } of result) {
      let msg = map.get(message.id)
      if (!msg) {
        msg = dumpMessageRow({row: message})
        map.set(message.id, msg)
        list.push(msg)
      }
      if (toolCall) {
        if(msg.toolCalls === undefined) {
          msg.toolCalls = []
        }
        msg.toolCalls.push(dumpToolCallRow(toolCall))
      }
      if (session) {
        msg.subSessions ??= []
        if (!msg.subSessions.some((subSession) => subSession.id === session.id)) {
          const selection = session.sources
            ?.find((source) => source.messageId === message.id)?.selection
          msg.subSessions.push({
            id: session.id,
            title: session.title,
            ...(selection ? { selection } : {}),
          })
        }
      }
    }

    return { messages: list }
  }

  searchSessions({
    sourceMessageId,
    limit,
    offset,
  }: SearchSessionsOptions) {
    function whereClause() {
      if (sourceMessageId === null) {
        return isNull(sessions.sourceMessageId)
      }else if (sourceMessageId) {
        return eq(sessions.sourceMessageId, sourceMessageId)
      }else {
        return undefined
      }
    }

    let rows = this.db.select().from(sessions)
      .where(whereClause())
      .orderBy(desc(sessions.updatedAt))
      .limit(limit || 10).offset(offset || 0).all()
    const sessionsList = rows.map(dumpSessionRow)
    return { sessions: sessionsList }
  }

  async chat({ sessionId, ...options }: { sessionId: string } & ChatRequestBody) {
    const { session } = this.getSession({ sessionId })
    const now = new Date()
    const assistantMessageId = generateId()
    const userMessage: Message = {
      id: options.messageId,
      sessionId: session.id,
      role: 'user' as const,
      content: options.message,
      createdAt: now,
      updatedAt: now,
      quotations: options.quotations,
    }
    const userContextMessage = toModelMessage(userMessage)
    const contextMessages = [...(session.context ?? []), userContextMessage]
    const model = this.aiConfigService.getModel(options.providerId)

    const result = streamText({
      model,
      prompt: contextMessages,
      onFinish: async ({ text, finishReason }) => {
        if (finishReason === 'error' || finishReason === 'interrupted') {
          return
        }

        const assistantContextMessage: ModelMessage = {
          role: 'assistant',
          content: [{ type: 'text', text }],
        }
        const updatedAt = new Date()
        const assistantMessage = {
          id: assistantMessageId,
          sessionId: session.id,
          role: 'assistant' as const,
          content: text,
          createdAt: updatedAt,
          updatedAt,
        }

        this.db.transaction((tx) => {
          tx.insert(messages).values([userMessage, assistantMessage]).run()
          tx.update(sessions)
            .set({
              title: createTitle(options.message),
              contextMessages: [...contextMessages, assistantContextMessage],
              updatedAt,
            })
            .where(eq(sessions.id, session.id))
            .run()
        })
      },
    })

    return { result, assistantMessageId }
  }

}

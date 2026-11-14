import { eq, desc, isNull, and, lte } from 'drizzle-orm';
import { streamText, type ModelMessage } from 'ai'

import { messages, sessions, toolCalls } from "../db/schema"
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
    const id = crypto.randomUUID()
    const title = options.title || 'New Session'

    const prepare = () => {
      return {
        sourceMessageId: null,
        sourceInfo: null,
        contextMessages: [],
      }
    }

    const prepareWithSource = () => {
      const source = options.source!
      const sourceMessage = this.db.select().from(messages)
        .where(eq(messages.id, source.messageId))
        .get()
      if (!sourceMessage) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Source message not found',
        })
      }
      const contextMessages = this.db.select().from(messages)
        .where(and(
          eq(messages.sessionId, sourceMessage.sessionId),
          lte(messages.createdAt, sourceMessage.createdAt),
        ))
        .orderBy(desc(messages.createdAt))
        .limit(10)
        .all()
        .map(toModelMessage)
      contextMessages.reverse() // Ensure chronological order
      contextMessages.push(toModelMessage(sourceMessage)) // Include the source message itself
      contextMessages.push({
        role: 'user',
        content: `user what to ask about "${source.content.slice(source.start, source.end)}"`,
      })
      return {
        sourceMessageId: source.messageId, 
        sourceInfo: { start: source.start, end: source.end, content: source.content },
        contextMessages,
      }
    }

    const info = options.source?
      prepareWithSource()
       :
      prepare()

    const row = {
      id,
      title,
      createdAt: now,
      updatedAt: now,
      ...info,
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
    const result = this.db.select().from(messages).leftJoin(toolCalls, eq(messages.id, toolCalls.messageId))
      .where(eq(messages.sessionId, sessionId))
      .orderBy(messages.createdAt)
      .limit(limit).offset(offset)
      .all()

    const map = new Map<string, Message>()
    const list: Message[] = []
    for (const { messages, tool_calls } of result) {
      let msg = map.get(messages.id)
      if (!msg) {
        msg = dumpMessageRow({row: messages})
        map.set(messages.id, msg)
      }
      if (tool_calls) {
        msg.toolCalls.push(dumpToolCallRow(tool_calls))
      }
      list.push(msg)
    }

    return { messages: list }
  }

  searchSessions({
    messageId,
    limit,
    offset,
  }: SearchSessionsOptions) {
    function whereClause() {
      if (messageId === null) {
        return isNull(sessions.sourceMessageId)
      }else if (messageId) {
        return eq(sessions.sourceMessageId, messageId)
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

  async chat({ sessionId, ...options }: { sessionId: string } & ChatOptions) {
    const { session } = this.getSession({ sessionId })
    const now = new Date()
    const userMessage = {
      id: crypto.randomUUID(),
      sessionId: session.id,
      role: 'user' as const,
      content: options.message,
      createdAt: now,
      updatedAt: now,
    }
    const userContextMessage = toModelMessage(userMessage)
    const contextMessages = [...(session.context ?? []), userContextMessage]
    const model = this.aiConfigService.getModel(options.providerId)
    const title = createTitle(options.message)
    this.db.update(sessions)
      .set({
        title,
        updatedAt: now,
      })
      .where(eq(sessions.id, session.id))
      .run()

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
          id: crypto.randomUUID(),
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
              contextMessages: [...contextMessages, assistantContextMessage],
              updatedAt,
            })
            .where(eq(sessions.id, session.id))
            .run()
        })
      },
    })

    return result
  }

}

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
        contextMessages: null,
      }
    }

    const prepareWithSource = () => {
      const source = options.source!
      const contextMessages = options.contextMessages ?? null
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
        if(msg.toolCalls === undefined) {
          msg.toolCalls = []
        }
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

  async chat({ sessionId, ...options }: { sessionId: string } & ChatRequestBody) {
    const { session } = this.getSession({ sessionId })
    const now = new Date()
    const userMessage: Message = {
      id: crypto.randomUUID(),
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
              title: createTitle(options.message),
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

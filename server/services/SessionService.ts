import { eq, desc, isNull } from 'drizzle-orm';

import { messages, sessions } from "../db/schema"
import { SqlClient } from "../types/db"

export class SessionService {
  constructor(
    private db: SqlClient,
  ) {}

  static inject = [dbToken] as const

  createSession(
    options: CreateSessionOptions,
  ) {
    // Implementation for creating a session
    const now = new Date()
    const id = crypto.randomUUID()
    const title = options.title || 'New Session'
    const { sourceMessageId, sourceInfo } = options.source?
      { sourceMessageId: options.source.messageId, 
        sourceInfo: { start: options.source.start, end: options.source.end, content: options.source.content } }
       :
      { sourceMessageId: null, sourceInfo: null }

    const row = {
      id,
      title,
      sourceMessageId,
      sourceInfo,
      createdAt: now,
      updatedAt: now,
      contextMessages: [],
    }

    this.db.insert(sessions).values(row)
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

  addMessage({
    sessionId,
    message,
  }: {
    sessionId: string
    message: Message
  }) {
    this.db.insert(messages).values({
      id: message.id,
      sessionId,
      role: message.role,
      content: message.content,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt,
    })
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
    const msg = this.db.select().from(messages)
      .where(eq(messages.sessionId, sessionId))
      .orderBy(desc(messages.createdAt))
      .limit(limit).offset(offset)
      .all()
    return { messages: msg }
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
      .orderBy(desc(sessions.createdAt))
      .limit(limit || 10).offset(offset || 0).all()
    const sessionsList = rows.map(dumpSessionRow)
    return { sessions: sessionsList }
  }
}

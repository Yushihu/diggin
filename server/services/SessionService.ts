import { drizzle } from 'drizzle-orm/libsql'
import type { SqlTransaction } from '../db/db'

export class SessionService {
  constructor(tx: SqlTransaction) {}

  static inject = [DB] as const

  async createSession(
    options: CreateSessionOptions,
  ): Promise<{ session: Session }> {
    // Implementation for creating a session
  }

  async addMessage({
    sessionId,
    message,
  }: {
    sessionId: string
    message: Message
  }): Promise<void> {
    // Implementation for sending a message
  }

  async getMessages({
    sessionId,
  }: {
    sessionId: string
  }): Promise<{ messages: Message[] }> {
    // Implementation for retrieving messages
  }
}

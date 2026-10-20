import { SessionRow } from "../db/schema";

export function dumpSessionRow(session: SessionRow): Session {
  return {
    id: session.id,
    title: session.title,
    createdAt: new Date(session.createdAt),
    updatedAt: new Date(session.updatedAt),
    context: session.contextMessages? session.contextMessages : undefined,
    source: session.sourceInfo ? {
      sessionId: session.id,
      messageId: session.sourceMessageId!,
      start: session.sourceInfo.start,
      end: session.sourceInfo.end,
      content: session.sourceInfo.content,
    } : undefined,
  }
}

import type { ModelMessage } from "ai";
import { MessageRow, SessionRow, ToolCallRow } from "../db/schema";
import type { Message } from "../../shared/types/message";

export function toModelMessage(
  message: Message,
): ModelMessage {
  const quotationsPart = message.quotations?.length ? `\n\nQuotations:\n${message.quotations.map((q) => `- ${q}`).join('\n')}\n\n` : ''
  const content = `${quotationsPart}${message.content}`
  return {
    role: message.role,
    content,
  };
}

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

export function dumpMessageRow(src: {
  row: MessageRow
  toolCalls?: ToolCall[]
}): Message {
  return {
    id: src.row.id,
    sessionId: src.row.sessionId,
    role: src.row.role as RoleType,
    content: src.row.content,
    quotations: src.row.quotations ?? [],
    createdAt: new Date(src.row.createdAt),
    updatedAt: new Date(src.row.updatedAt),
    toolCalls: src.toolCalls || [],
  }
}

export function dumpToolCallRow(toolCall: ToolCallRow): ToolCall {
  return {
    id: toolCall.id,
    messageId: toolCall.messageId,
    toolName: toolCall.toolName,
    input: toolCall.input,
    output: toolCall.output,
    createdAt: new Date(toolCall.createdAt),
    updatedAt: new Date(toolCall.updatedAt),
  }
}

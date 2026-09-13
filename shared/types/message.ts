export type RoleType = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  sessionId: string;
  role: RoleType;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ToolCall {
  id: number;
  messageId: string;
  toolName: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

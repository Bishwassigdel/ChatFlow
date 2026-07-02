export type MessageRole = "user" | "assistant" | "system";

export type AIModel = "gpt-4o" | "claude-3.5" | "gemini-pro" | "llama-3";

export interface MessageReaction {
  emoji: string;
  count: number;
  active: boolean;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: Date;
  isStreaming?: boolean;
  reactions?: MessageReaction[];
  pinned?: boolean;
  edited?: boolean;
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
  size: number;
}

export interface Conversation {
  id: string;
  title: string;
  folderId?: string;
  pinned: boolean;
  messages: ChatMessage[];
  model: AIModel;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationFolder {
  id: string;
  name: string;
  color: string;
}

export type UserRole = "user" | "moderator" | "admin";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: UserRole;
  isEmailVerified?: boolean;
  preferences?: {
    defaultModel?: AIModel;
    theme?: string;
  };
}

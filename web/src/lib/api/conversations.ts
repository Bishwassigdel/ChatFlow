import { apiFetch, apiStream } from './client';
import type { AIModel, Conversation, ConversationFolder } from '@/types/chat';

function parseDates<T extends { createdAt?: string | Date; updatedAt?: string | Date }>(obj: T): T {
  return {
    ...obj,
    createdAt: obj.createdAt ? new Date(obj.createdAt) : undefined,
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt) : undefined,
  } as T;
}

function parseConversation(raw: Conversation): Conversation {
  return {
    ...parseDates(raw),
    messages: (raw.messages || []).map((m) => ({
      ...m,
      createdAt: new Date(m.createdAt),
    })),
  };
}

export async function fetchConversations(params?: {
  page?: number;
  search?: string;
  pinned?: boolean;
}) {
  const qs = new URLSearchParams();
  if (params?.page) qs.set('page', String(params.page));
  if (params?.search) qs.set('search', params.search);
  if (params?.pinned) qs.set('pinned', 'true');

  const res = await apiFetch<{ success: boolean; data: Conversation[] }>(
    `/conversations?${qs.toString()}`
  );
  return res.data.map(parseConversation);
}

export async function fetchConversation(id: string) {
  const res = await apiFetch<{ success: boolean; conversation: Conversation }>(`/conversations/${id}`);
  return parseConversation(res.conversation);
}

export async function createConversation(data?: { title?: string; model?: AIModel }) {
  const res = await apiFetch<{ success: boolean; conversation: Conversation }>('/conversations', {
    method: 'POST',
    body: JSON.stringify(data || {}),
  });
  return parseConversation(res.conversation);
}

export async function updateConversation(
  id: string,
  data: Partial<{ title: string; model: AIModel; pinned: boolean; folderId: string | null }>
) {
  const res = await apiFetch<{ success: boolean; conversation: Conversation }>(`/conversations/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  return parseConversation(res.conversation);
}

export async function deleteConversation(id: string) {
  return apiFetch(`/conversations/${id}`, { method: 'DELETE' });
}

export async function sendMessage(
  conversationId: string,
  content: string,
  model?: AIModel,
  onChunk?: (chunk: string, full: string) => void
) {
  if (onChunk) {
    const result = await apiStream(
      `/conversations/${conversationId}/messages`,
      { content, model },
      onChunk
    );
    return result as {
      userMessage: Conversation['messages'][0];
      assistantMessage: Conversation['messages'][0];
      conversation: Conversation;
    };
  }

  const res = await apiFetch<{
    success: boolean;
    userMessage: Conversation['messages'][0];
    assistantMessage: Conversation['messages'][0];
    conversation: Conversation;
  }>(`/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ content, model }),
  });

  return {
    userMessage: { ...res.userMessage, createdAt: new Date(res.userMessage.createdAt) },
    assistantMessage: { ...res.assistantMessage, createdAt: new Date(res.assistantMessage.createdAt) },
    conversation: parseConversation(res.conversation),
  };
}

export async function editMessage(conversationId: string, messageId: string, content: string) {
  const res = await apiFetch<{ success: boolean; message: Conversation['messages'][0] }>(
    `/conversations/${conversationId}/messages/${messageId}`,
    { method: 'PATCH', body: JSON.stringify({ content }) }
  );
  return { ...res.message, createdAt: new Date(res.message.createdAt) };
}

export async function addReaction(conversationId: string, messageId: string, emoji: string) {
  const res = await apiFetch<{ success: boolean; message: Conversation['messages'][0] }>(
    `/conversations/${conversationId}/messages/${messageId}/reactions`,
    { method: 'POST', body: JSON.stringify({ emoji }) }
  );
  return { ...res.message, createdAt: new Date(res.message.createdAt) };
}

export async function fetchFolders() {
  const res = await apiFetch<{ success: boolean; folders: ConversationFolder[] }>('/conversations/folders');
  return res.folders;
}

export async function createFolder(name: string, color: string) {
  const res = await apiFetch<{ success: boolean; folder: ConversationFolder }>('/conversations/folders', {
    method: 'POST',
    body: JSON.stringify({ name, color }),
  });
  return res.folder;
}

export async function moveToFolder(conversationId: string, folderId?: string) {
  const res = await apiFetch<{ success: boolean; conversation: Conversation }>(
    `/conversations/${conversationId}/folder`,
    { method: 'PATCH', body: JSON.stringify({ folderId: folderId || null }) }
  );
  return parseConversation(res.conversation);
}

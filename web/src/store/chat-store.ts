"use client";

import { create } from "zustand";
import type {
  AIModel,
  ChatMessage,
  Conversation,
  ConversationFolder,
} from "@/types/chat";
import * as conversationsApi from "@/lib/api/conversations";
import { joinConversation, leaveConversation } from "@/lib/api/socket";
import { toast } from "sonner";

interface ChatState {
  conversations: Conversation[];
  folders: ConversationFolder[];
  activeConversationId: string | null;
  sidebarCollapsed: boolean;
  sidebarOpen: boolean;
  selectedModel: AIModel;
  isStreaming: boolean;
  searchQuery: string;
  onboardingComplete: boolean;
  isHydrated: boolean;
  isLoading: boolean;

  hydrate: () => Promise<void>;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  setSelectedModel: (model: AIModel) => void;
  setSearchQuery: (query: string) => void;
  setOnboardingComplete: (complete: boolean) => void;
  createConversation: () => Promise<string>;
  selectConversation: (id: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  pinConversation: (id: string) => Promise<void>;
  renameConversation: (id: string, title: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  editMessage: (messageId: string, content: string) => Promise<void>;
  addReaction: (messageId: string, emoji: string) => Promise<void>;
  createFolder: (name: string, color: string) => Promise<void>;
  moveToFolder: (conversationId: string, folderId: string | undefined) => Promise<void>;
}

export const useChatStore = create<ChatState>()((set, get) => ({
  conversations: [],
  folders: [],
  activeConversationId: null,
  sidebarCollapsed: false,
  sidebarOpen: false,
  selectedModel: "gpt-4o",
  isStreaming: false,
  searchQuery: "",
  onboardingComplete: false,
  isHydrated: false,
  isLoading: false,

  hydrate: async () => {
    if (get().isHydrated) return;
    set({ isLoading: true });
    try {
      const [conversations, folders] = await Promise.all([
        conversationsApi.fetchConversations(),
        conversationsApi.fetchFolders(),
      ]);
      set({
        conversations,
        folders,
        isHydrated: true,
        activeConversationId: conversations[0]?.id ?? null,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load chats");
    } finally {
      set({ isLoading: false });
    }
  },

  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSelectedModel: (model) => set({ selectedModel: model }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setOnboardingComplete: (complete) => set({ onboardingComplete: complete }),

  createConversation: async () => {
    const { selectedModel } = get();
    const conversation = await conversationsApi.createConversation({ model: selectedModel });
    set((state) => ({
      conversations: [conversation, ...state.conversations],
      activeConversationId: conversation.id,
    }));
    joinConversation(conversation.id);
    return conversation.id;
  },

  selectConversation: async (id) => {
    const prev = get().activeConversationId;
    if (prev && prev !== id) leaveConversation(prev);

    set({ activeConversationId: id, sidebarOpen: false });
    joinConversation(id);

    const existing = get().conversations.find((c) => c.id === id);
    if (existing && existing.messages.length > 0) return;

    try {
      const full = await conversationsApi.fetchConversation(id);
      set((state) => ({
        conversations: state.conversations.map((c) => (c.id === id ? full : c)),
      }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load conversation");
    }
  },

  deleteConversation: async (id) => {
    await conversationsApi.deleteConversation(id);
    set((state) => {
      const conversations = state.conversations.filter((c) => c.id !== id);
      return {
        conversations,
        activeConversationId:
          state.activeConversationId === id
            ? conversations[0]?.id ?? null
            : state.activeConversationId,
      };
    });
  },

  pinConversation: async (id) => {
    const conv = get().conversations.find((c) => c.id === id);
    if (!conv) return;
    const updated = await conversationsApi.updateConversation(id, { pinned: !conv.pinned });
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, pinned: updated.pinned } : c
      ),
    }));
  },

  renameConversation: async (id, title) => {
    const updated = await conversationsApi.updateConversation(id, { title });
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, title: updated.title, updatedAt: updated.updatedAt } : c
      ),
    }));
  },

  sendMessage: async (content) => {
    let { activeConversationId, conversations, selectedModel } = get();
    if (!content.trim()) return;

    if (!activeConversationId) {
      activeConversationId = await get().createConversation();
    }

    const assistantId = `pending-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: content.trim(),
      createdAt: new Date(),
    };
    const assistantMessage: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      createdAt: new Date(),
      isStreaming: true,
    };

    set((state) => ({
      isStreaming: true,
      conversations: state.conversations.map((c) => {
        if (c.id !== activeConversationId) return c;
        return {
          ...c,
          model: selectedModel,
          updatedAt: new Date(),
          messages: [...c.messages, userMessage, assistantMessage],
        };
      }),
    }));

    try {
      const result = await conversationsApi.sendMessage(
        activeConversationId!,
        content,
        selectedModel,
        (_chunk, full) => {
          set((state) => ({
            conversations: state.conversations.map((c) => {
              if (c.id !== activeConversationId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantId ? { ...m, content: full } : m
                ),
              };
            }),
          }));
        }
      );

      set((state) => ({
        isStreaming: false,
        conversations: state.conversations.map((c) => {
          if (c.id !== activeConversationId) return c;
          const withoutPending = c.messages.filter(
            (m) => m.id !== userMessage.id && m.id !== assistantId
          );
          return {
            ...c,
            title: result.conversation.title,
            updatedAt: result.conversation.updatedAt,
            messages: [...withoutPending, result.userMessage, result.assistantMessage],
          };
        }),
      }));
    } catch (err) {
      set({ isStreaming: false });
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    }
  },

  editMessage: async (messageId, content) => {
    const { activeConversationId } = get();
    if (!activeConversationId) return;
    const updated = await conversationsApi.editMessage(activeConversationId, messageId, content);
    set((state) => ({
      conversations: state.conversations.map((c) => ({
        ...c,
        messages: c.messages.map((m) => (m.id === messageId ? updated : m)),
      })),
    }));
  },

  addReaction: async (messageId, emoji) => {
    const { activeConversationId } = get();
    if (!activeConversationId) return;
    const updated = await conversationsApi.addReaction(activeConversationId, messageId, emoji);
    set((state) => ({
      conversations: state.conversations.map((c) => ({
        ...c,
        messages: c.messages.map((m) => (m.id === messageId ? updated : m)),
      })),
    }));
  },

  createFolder: async (name, color) => {
    const folder = await conversationsApi.createFolder(name, color);
    set((state) => ({ folders: [...state.folders, folder] }));
  },

  moveToFolder: async (conversationId, folderId) => {
    const updated = await conversationsApi.moveToFolder(conversationId, folderId);
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId ? { ...c, folderId: updated.folderId } : c
      ),
    }));
  },
}));

export function useActiveConversation(): Conversation | null {
  const conversations = useChatStore((s) => s.conversations);
  const activeId = useChatStore((s) => s.activeConversationId);
  return conversations.find((c) => c.id === activeId) ?? null;
}

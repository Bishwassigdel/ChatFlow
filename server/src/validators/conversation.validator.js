const { z } = require('zod');

const createConversationSchema = z.object({
  body: z.object({
    title: z.string().max(200).optional(),
    model: z.enum(['gpt-4o', 'claude-3.5', 'gemini-pro', 'llama-3']).optional(),
    folderId: z.string().optional(),
  }),
});

const updateConversationSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    title: z.string().max(200).optional(),
    model: z.enum(['gpt-4o', 'claude-3.5', 'gemini-pro', 'llama-3']).optional(),
    pinned: z.boolean().optional(),
    folderId: z.string().nullable().optional(),
    archived: z.boolean().optional(),
  }),
});

const conversationIdSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});

const sendMessageSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    content: z.string().min(1).max(4000),
    model: z.enum(['gpt-4o', 'claude-3.5', 'gemini-pro', 'llama-3']).optional(),
  }),
});

const editMessageSchema = z.object({
  params: z.object({ id: z.string().min(1), messageId: z.string().min(1) }),
  body: z.object({ content: z.string().min(1).max(4000) }),
});

const reactionSchema = z.object({
  params: z.object({ id: z.string().min(1), messageId: z.string().min(1) }),
  body: z.object({ emoji: z.string().min(1).max(10) }),
});

const createFolderSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(50),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  }),
});

const listConversationsSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    sort: z.string().optional(),
    search: z.string().optional(),
    pinned: z.enum(['true', 'false']).optional(),
    folderId: z.string().optional(),
  }),
});

module.exports = {
  createConversationSchema,
  updateConversationSchema,
  conversationIdSchema,
  sendMessageSchema,
  editMessageSchema,
  reactionSchema,
  createFolderSchema,
  listConversationsSchema,
};

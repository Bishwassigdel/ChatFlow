const Conversation = require('../models/Conversation');
const ConversationFolder = require('../models/ConversationFolder');
const Message = require('../models/Message');
const ApiError = require('../utils/ApiError');
const { parsePagination, paginatedResponse } = require('../utils/pagination');
const { streamResponse, generateTitle } = require('./ai.service');

function formatMessage(msg, userId) {
  const reactions = (msg.reactions || []).map((r) => ({
    emoji: r.emoji,
    count: r.users.length,
    active: r.users.some((u) => u.toString() === userId?.toString()),
  }));

  return {
    id: msg._id.toString(),
    role: msg.role,
    content: msg.content,
    createdAt: msg.createdAt,
    isStreaming: msg.isStreaming || false,
    reactions,
    pinned: msg.pinned,
    edited: msg.edited,
    attachments: (msg.attachments || []).map((a) => ({
      id: a._id?.toString(),
      name: a.name,
      type: a.type,
      url: a.url,
      size: a.size,
    })),
  };
}

function formatConversation(conv, messages = [], userId) {
  return {
    id: conv._id.toString(),
    title: conv.title,
    folderId: conv.folder?.toString() || undefined,
    pinned: conv.pinned,
    model: conv.model,
    createdAt: conv.createdAt,
    updatedAt: conv.updatedAt,
    messages: messages.map((m) => formatMessage(m, userId)),
  };
}

async function assertOwnership(conversationId, userId) {
  const conv = await Conversation.findOne({ _id: conversationId, user: userId });
  if (!conv) throw ApiError.notFound('Conversation not found');
  return conv;
}

async function listConversations(userId, query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = { user: userId, archived: false };

  if (query.search) filter.title = { $regex: query.search, $options: 'i' };
  if (query.pinned === 'true') filter.pinned = true;
  if (query.folderId) filter.folder = query.folderId;

  const [conversations, total] = await Promise.all([
    Conversation.find(filter).sort(sort).skip(skip).limit(limit).populate('lastMessage').lean(),
    Conversation.countDocuments(filter),
  ]);

  const data = await Promise.all(
    conversations.map(async (c) => {
      const messages = c.lastMessage ? [c.lastMessage] : [];
      return formatConversation(c, messages, userId);
    })
  );
  return paginatedResponse(data, total, { page, limit });
}

async function getConversation(userId, conversationId) {
  const conv = await assertOwnership(conversationId, userId);
  const messages = await Message.find({ conversation: conv._id }).sort({ createdAt: 1 }).limit(200);
  return formatConversation(conv, messages, userId);
}

async function createConversation(userId, { title, model, folderId } = {}) {
  const conv = await Conversation.create({
    user: userId,
    title: title || 'New conversation',
    model: model || 'gpt-4o',
    folder: folderId || null,
  });
  return formatConversation(conv, [], userId);
}

async function updateConversation(userId, conversationId, updates) {
  const conv = await assertOwnership(conversationId, userId);

  if (updates.title !== undefined) conv.title = updates.title;
  if (updates.model !== undefined) conv.model = updates.model;
  if (updates.pinned !== undefined) conv.pinned = updates.pinned;
  if (updates.archived !== undefined) conv.archived = updates.archived;
  if (updates.folderId !== undefined) conv.folder = updates.folderId;

  await conv.save();
  return formatConversation(conv, [], userId);
}

async function deleteConversation(userId, conversationId) {
  const conv = await assertOwnership(conversationId, userId);
  await Message.deleteMany({ conversation: conv._id });
  await conv.deleteOne();
  return { deleted: true };
}

async function sendMessage(userId, conversationId, { content, model }, onChunk) {
  const conv = await assertOwnership(conversationId, userId);
  const selectedModel = model || conv.model;

  const isFirst = conv.messageCount === 0;
  if (isFirst) {
    conv.title = generateTitle(content);
  }
  conv.model = selectedModel;
  conv.messageCount += 1;

  const userMessage = await Message.create({
    conversation: conv._id,
    user: userId,
    role: 'user',
    content: content.trim(),
    model: selectedModel,
    seenBy: [userId],
  });

  const assistantMessage = await Message.create({
    conversation: conv._id,
    role: 'assistant',
    content: '',
    model: selectedModel,
    isStreaming: true,
  });

  conv.lastMessage = assistantMessage._id;
  conv.messageCount += 1;
  await conv.save();

  let fullContent = '';
  for await (const chunk of streamResponse(content, selectedModel)) {
    fullContent += chunk;
    if (onChunk) onChunk(chunk, fullContent);
  }

  assistantMessage.content = fullContent;
  assistantMessage.isStreaming = false;
  await assistantMessage.save();

  return {
    conversation: formatConversation(conv, [userMessage, assistantMessage], userId),
    userMessage: formatMessage(userMessage, userId),
    assistantMessage: formatMessage(assistantMessage, userId),
  };
}

async function editMessage(userId, conversationId, messageId, content) {
  await assertOwnership(conversationId, userId);
  const msg = await Message.findOne({ _id: messageId, conversation: conversationId, role: 'user' });
  if (!msg) throw ApiError.notFound('Message not found');

  msg.content = content;
  msg.edited = true;
  await msg.save();
  return formatMessage(msg, userId);
}

async function addReaction(userId, conversationId, messageId, emoji) {
  await assertOwnership(conversationId, userId);
  const msg = await Message.findById(messageId);
  if (!msg) throw ApiError.notFound('Message not found');

  const existing = msg.reactions.find((r) => r.emoji === emoji);
  if (existing) {
    const idx = existing.users.findIndex((u) => u.toString() === userId.toString());
    if (idx > -1) existing.users.splice(idx, 1);
    else existing.users.push(userId);
    if (existing.users.length === 0) {
      msg.reactions = msg.reactions.filter((r) => r.emoji !== emoji);
    }
  } else {
    msg.reactions.push({ emoji, users: [userId] });
  }
  await msg.save();
  return formatMessage(msg, userId);
}

async function listFolders(userId) {
  const folders = await ConversationFolder.find({ user: userId }).sort({ name: 1 });
  return folders.map((f) => ({
    id: f._id.toString(),
    name: f.name,
    color: f.color,
  }));
}

async function createFolder(userId, { name, color }) {
  const folder = await ConversationFolder.create({ user: userId, name, color: color || '#8b5cf6' });
  return { id: folder._id.toString(), name: folder.name, color: folder.color };
}

async function moveToFolder(userId, conversationId, folderId) {
  const conv = await assertOwnership(conversationId, userId);
  conv.folder = folderId || null;
  await conv.save();
  return formatConversation(conv, [], userId);
}

module.exports = {
  listConversations,
  getConversation,
  createConversation,
  updateConversation,
  deleteConversation,
  sendMessage,
  editMessage,
  addReaction,
  listFolders,
  createFolder,
  moveToFolder,
  formatMessage,
  formatConversation,
};

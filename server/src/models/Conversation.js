const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'New conversation', trim: true, maxlength: 200 },
    model: { type: String, enum: ['gpt-4o', 'claude-3.5', 'gemini-pro', 'llama-3'], default: 'gpt-4o' },
    pinned: { type: Boolean, default: false },
    folder: { type: mongoose.Schema.Types.ObjectId, ref: 'ConversationFolder', default: null },
    lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', default: null },
    messageCount: { type: Number, default: 0 },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

conversationSchema.index({ user: 1, updatedAt: -1 });
conversationSchema.index({ user: 1, pinned: -1, updatedAt: -1 });
conversationSchema.index({ title: 'text' });

module.exports = mongoose.model('Conversation', conversationSchema);

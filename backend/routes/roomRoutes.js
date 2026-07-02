const express = require('express');
const Room = require('../models/Room');
const Message = require('../models/Message');
const { protect } = require('../middleware/authMiddleware');
const { joinRoom } = require('../socket/socketHandlers');

const router = express.Router();

// GET /api/rooms — user's rooms
router.get('/', protect, async (req, res) => {
  try {
    const rooms = await Room.find({ members: req.user.id })
      .populate('members', '-password')
      .populate({ path: 'lastMessage', populate: { path: 'sender', select: 'username' } })
      .sort({ updatedAt: -1 });
    res.json(rooms);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/rooms — create group
router.post('/', protect, async (req, res) => {
  try {
    const { name, description, members = [] } = req.body;
    const allMembers = [...new Set([req.user.id, ...members])];
    const room = await Room.create({ name, description, type: 'group', members: allMembers, admin: req.user.id });
    joinRoom(room._id, allMembers);
    res.status(201).json(await room.populate('members', '-password'));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/rooms/dm — open or get DM
router.post('/dm', protect, async (req, res) => {
  try {
    const { userId } = req.body;
    const members = [req.user.id, userId];
    const existing = await Room.findOne({ type: 'private', members: { $all: members, $size: 2 } })
      .populate('members', '-password');
    if (existing) {
      joinRoom(existing._id, members);
      return res.json(existing);
    }
    const room = await Room.create({ name: 'DM', type: 'private', members, admin: req.user.id });
    joinRoom(room._id, members);
    res.status(201).json(await room.populate('members', '-password'));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/rooms/:id/messages
router.get('/:id/messages', protect, async (req, res) => {
  try {
    const messages = await Message.find({ room: req.params.id })
      .populate('sender', 'username avatar')
      .sort({ createdAt: 1 }).limit(100);
    res.json(messages);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/rooms/:id/messages/:msgId — soft delete
router.delete('/:id/messages/:msgId', protect, async (req, res) => {
  try {
    const msg = await Message.findById(req.params.msgId);
    if (!msg) return res.status(404).json({ message: 'Message not found' });
    if (msg.sender.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not your message' });
    msg.deleted = true;
    msg.content = 'This message was deleted';
    await msg.save();
    res.json({ success: true, messageId: msg._id, roomId: req.params.id });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/rooms/:id/messages/:msgId/react — toggle reaction
router.post('/:id/messages/:msgId/react', protect, async (req, res) => {
  try {
    const { emoji } = req.body;
    const msg = await Message.findById(req.params.msgId);
    if (!msg) return res.status(404).json({ message: 'Message not found' });
    const existing = msg.reactions.find(r => r.emoji === emoji);
    if (existing) {
      const idx = existing.users.findIndex(u => u.toString() === req.user.id);
      if (idx > -1) existing.users.splice(idx, 1);
      else existing.users.push(req.user.id);
      if (existing.users.length === 0)
        msg.reactions = msg.reactions.filter(r => r.emoji !== emoji);
    } else {
      msg.reactions.push({ emoji, users: [req.user.id] });
    }
    await msg.save();
    res.json(msg);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
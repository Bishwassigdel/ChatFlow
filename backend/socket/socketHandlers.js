const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const Room = require('../models/Room');
const User = require('../models/User');

const onlineUsers = new Map();
let ioInstance = null;

const initSocket = (io) => {
  ioInstance = io;
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No token'));
    try { socket.userId = jwt.verify(token, process.env.JWT_SECRET).id; next(); }
    catch { next(new Error('Invalid token')); }
  });

  io.on('connection', async (socket) => {
    const uid = socket.userId;
    if (!onlineUsers.has(uid)) onlineUsers.set(uid, new Set());
    onlineUsers.get(uid).add(socket.id);
    await User.findByIdAndUpdate(uid, { isOnline: true, lastSeen: new Date() });
    io.emit('user_status', { userId: uid, isOnline: true });
    socket.emit('online_users', Array.from(onlineUsers.keys()));

    const rooms = await Room.find({ members: uid });
    rooms.forEach(r => socket.join(r._id.toString()));

    // ── Send message ──────────────────────────────────
    socket.on('send_message', async ({ roomId, content, type = 'text' }) => {
      try {
        const msg = await Message.create({ room: roomId, sender: uid, content, type, readBy: [uid] });
        await Room.findByIdAndUpdate(roomId, { lastMessage: msg._id, updatedAt: new Date() });
        const populated = await msg.populate('sender', 'username avatar');
        io.to(roomId).emit('new_message', populated);
      } catch (err) { socket.emit('error', { message: err.message }); }
    });

    // ── Delete message ────────────────────────────────
    socket.on('delete_message', async ({ roomId, messageId }) => {
      try {
        const msg = await Message.findById(messageId);
        if (!msg || msg.sender.toString() !== uid) return;
        msg.deleted = true; msg.content = 'This message was deleted';
        await msg.save();
        io.to(roomId).emit('message_deleted', { messageId, roomId });
      } catch (err) { socket.emit('error', { message: err.message }); }
    });

    // ── React to message ──────────────────────────────
    socket.on('react_message', async ({ roomId, messageId, emoji }) => {
      try {
        const msg = await Message.findById(messageId);
        if (!msg) return;
        const existing = msg.reactions.find(r => r.emoji === emoji);
        if (existing) {
          const idx = existing.users.findIndex(u => u.toString() === uid);
          if (idx > -1) existing.users.splice(idx, 1);
          else existing.users.push(uid);
          if (existing.users.length === 0) msg.reactions = msg.reactions.filter(r => r.emoji !== emoji);
        } else {
          msg.reactions.push({ emoji, users: [uid] });
        }
        await msg.save();
        io.to(roomId).emit('message_reacted', { messageId, reactions: msg.reactions });
      } catch (err) { socket.emit('error', { message: err.message }); }
    });

    // ── Typing ────────────────────────────────────────
    socket.on('typing_start', ({ roomId }) => socket.to(roomId).emit('user_typing',      { userId: uid, roomId }));
    socket.on('typing_stop',  ({ roomId }) => socket.to(roomId).emit('user_stop_typing', { userId: uid, roomId }));

    // ── Join room ─────────────────────────────────────
    socket.on('join_room', (roomId) => socket.join(roomId));

    // ── Mark read ─────────────────────────────────────
    socket.on('mark_read', async ({ roomId }) => {
      await Message.updateMany({ room: roomId, readBy: { $ne: uid } }, { $addToSet: { readBy: uid } });
      io.to(roomId).emit('messages_read', { roomId, userId: uid });
    });

    // ── Disconnect ────────────────────────────────────
    socket.on('disconnect', async () => {
      const sockets = onlineUsers.get(uid);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(uid);
          await User.findByIdAndUpdate(uid, { isOnline: false, lastSeen: new Date() });
          io.emit('user_status', { userId: uid, isOnline: false });
        }
      }
    });
  });
};

// Join every currently-connected socket belonging to the given member ids
// to `roomId`'s Socket.IO channel. Call this right after a room (group or
// DM) is created via the REST API so every participant — not just whoever
// happens to be in a room they joined at connection time — receives
// `new_message` / `user_typing` / etc. in real time without reconnecting.
function joinRoom(roomId, memberIds = []) {
  if (!ioInstance) return;
  const room = roomId.toString();
  memberIds.forEach((uid) => {
    const socketIds = onlineUsers.get(uid?.toString());
    if (!socketIds) return;
    socketIds.forEach((socketId) => {
      const s = ioInstance.sockets.sockets.get(socketId);
      if (s) s.join(room);
    });
  });
}

module.exports = { initSocket, joinRoom };
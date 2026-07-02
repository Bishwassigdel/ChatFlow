const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const conversationService = require('../services/conversation.service');
const notificationService = require('../services/notification.service');

const onlineUsers = new Map();
let ioInstance = null;

function initSocket(io) {
  ioInstance = io;

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = jwt.verify(token, env.jwtAccessSecret);
      socket.userId = decoded.sub;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const uid = socket.userId;

    if (!onlineUsers.has(uid)) onlineUsers.set(uid, new Set());
    onlineUsers.get(uid).add(socket.id);

    await User.findByIdAndUpdate(uid, { isOnline: true, lastSeen: new Date() });
    io.emit('presence:update', { userId: uid, isOnline: true });
    socket.emit('presence:online_users', Array.from(onlineUsers.keys()));

    socket.on('conversation:join', (conversationId) => {
      socket.join(`conversation:${conversationId}`);
    });

    socket.on('conversation:leave', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    socket.on('typing:start', ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit('typing:start', { userId: uid, conversationId });
    });

    socket.on('typing:stop', ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit('typing:stop', { userId: uid, conversationId });
    });

    socket.on('message:delivered', async ({ conversationId, messageId }) => {
      io.to(`conversation:${conversationId}`).emit('message:delivered', { messageId, userId: uid });
    });

    socket.on('message:seen', async ({ conversationId, messageId }) => {
      io.to(`conversation:${conversationId}`).emit('message:seen', { messageId, userId: uid });
    });

    socket.on('ai:send', async ({ conversationId, content, model }, ack) => {
      try {
        const room = `conversation:${conversationId}`;
        socket.to(room).emit('typing:start', { userId: 'assistant', conversationId });

        const result = await conversationService.sendMessage(uid, conversationId, { content, model }, (chunk, full) => {
          io.to(room).emit('ai:chunk', { conversationId, chunk, full });
        });

        io.to(room).emit('ai:complete', { conversationId, ...result });
        socket.to(room).emit('typing:stop', { userId: 'assistant', conversationId });

        if (ack) ack({ success: true, ...result });
      } catch (err) {
        if (ack) ack({ success: false, message: err.message });
      }
    });

    socket.on('disconnect', async () => {
      const sockets = onlineUsers.get(uid);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(uid);
          await User.findByIdAndUpdate(uid, { isOnline: false, lastSeen: new Date() });
          io.emit('presence:update', { userId: uid, isOnline: false });
        }
      }
    });
  });
}

function emitNotification(userId, notification) {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit('notification:new', notification);
}

function joinUserRoom(userId, socketId) {
  if (!ioInstance) return;
  const socket = ioInstance.sockets.sockets.get(socketId);
  if (socket) socket.join(`user:${userId}`);
}

module.exports = { initSocket, emitNotification, joinUserRoom, onlineUsers };

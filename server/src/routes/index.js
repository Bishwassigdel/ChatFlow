const express = require('express');
const authRoutes = require('./auth.routes');
const conversationRoutes = require('./conversation.routes');
const notificationRoutes = require('./notification.routes');
const adminRoutes = require('./admin.routes');
const uploadRoutes = require('./upload.routes');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'ChatFlow API is running', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/conversations', conversationRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);
router.use('/uploads', uploadRoutes);

module.exports = router;

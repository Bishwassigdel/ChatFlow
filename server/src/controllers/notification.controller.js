const notificationService = require('../services/notification.service');

const list = async (req, res) => {
  const result = await notificationService.listNotifications(req.user._id, req.query);
  res.json({ success: true, ...result });
};

const markRead = async (req, res) => {
  const notification = await notificationService.markRead(req.user._id, req.params.id);
  res.json({ success: true, notification });
};

const markAllRead = async (req, res) => {
  await notificationService.markAllRead(req.user._id);
  res.json({ success: true });
};

module.exports = { list, markRead, markAllRead };

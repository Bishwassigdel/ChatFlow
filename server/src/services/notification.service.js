const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const { parsePagination, paginatedResponse } = require('../utils/pagination');

function formatNotification(n) {
  return {
    id: n._id.toString(),
    type: n.type,
    title: n.title,
    body: n.body,
    read: n.read,
    link: n.link,
    createdAt: n.createdAt,
  };
}

async function listNotifications(userId, query) {
  const { page, limit, skip } = parsePagination(query, { limit: 30 });
  const filter = { user: userId };
  if (query.unread === 'true') filter.read = false;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: userId, read: false }),
  ]);

  return {
    ...paginatedResponse(items.map(formatNotification), total, { page, limit }),
    unreadCount,
  };
}

async function markRead(userId, notificationId) {
  const n = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { read: true },
    { new: true }
  );
  if (!n) throw ApiError.notFound('Notification not found');
  return formatNotification(n);
}

async function markAllRead(userId) {
  await Notification.updateMany({ user: userId, read: false }, { read: true });
  return { success: true };
}

async function createNotification(data) {
  const n = await Notification.create(data);
  return formatNotification(n);
}

module.exports = { listNotifications, markRead, markAllRead, createNotification, formatNotification };

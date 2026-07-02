const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { parsePagination, paginatedResponse } = require('../utils/pagination');

const stats = async (_req, res) => {
  const [users, conversations, messages] = await Promise.all([
    User.countDocuments(),
    Conversation.countDocuments(),
    Message.countDocuments(),
  ]);

  res.json({
    success: true,
    stats: { users, conversations, messages },
  });
};

const listUsers = async (req, res) => {
  const { page, limit, skip, sort } = parsePagination(req.query);
  const filter = {};
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  if (req.query.role) filter.role = req.query.role;

  const [users, total] = await Promise.all([
    User.find(filter).sort(sort).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    ...paginatedResponse(users.map((u) => u.toPublicJSON()), total, { page, limit }),
  });
};

const updateUserRole = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true }
  );
  res.json({ success: true, user: user?.toPublicJSON() });
};

module.exports = { stats, listUsers, updateUserRole };

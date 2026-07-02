const crypto = require('crypto');
const User = require('../models/User');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const { generateSecureToken, createSession, refreshAccessToken, revokeSession, revokeAllUserSessions, getUserSessions } = require('./token.service');
const { sendVerificationEmail, sendPasswordResetEmail } = require('./email.service');

async function register({ name, email, password, rememberMe }, meta = {}) {
  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('Email already registered');

  const verificationToken = generateSecureToken();
  const user = await User.create({
    name,
    email,
    password,
    emailVerificationToken: crypto.createHash('sha256').update(verificationToken).digest('hex'),
    emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  await sendVerificationEmail(user, verificationToken);
  await Notification.create({
    user: user._id,
    type: 'system',
    title: 'Welcome to ChatFlow',
    body: 'Your premium AI workspace is ready.',
  });

  const tokens = await createSession(user._id, { rememberMe, ...meta });
  return { user: user.toPublicJSON(), ...tokens };
}

async function login({ email, password, rememberMe }, meta = {}) {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  user.isOnline = true;
  user.lastSeen = new Date();
  await user.save();

  const tokens = await createSession(user._id, { rememberMe, ...meta });
  return { user: user.toPublicJSON(), ...tokens };
}

async function logout(refreshToken) {
  if (refreshToken) await revokeSession(refreshToken);
}

async function refresh(refreshToken) {
  const result = await refreshAccessToken(refreshToken);
  if (!result) throw ApiError.unauthorized('Invalid refresh token');
  const user = await User.findById(result.userId);
  return { accessToken: result.accessToken, user: user.toPublicJSON() };
}

async function getProfile(userId) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  return user.toPublicJSON();
}

async function updateProfile(userId, data) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  if (data.name) user.name = data.name;
  if (data.avatar !== undefined) user.avatar = data.avatar;
  if (data.preferences) {
    user.preferences = { ...user.preferences.toObject?.() ?? user.preferences, ...data.preferences };
  }
  await user.save();
  return user.toPublicJSON();
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password');
  if (!user || !(await user.matchPassword(currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  await revokeAllUserSessions(userId);
  return true;
}

async function forgotPassword(email) {
  const user = await User.findOne({ email });
  if (!user) return { sent: true };

  const resetToken = generateSecureToken();
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();
  await sendPasswordResetEmail(user, resetToken);
  return { sent: true };
}

async function resetPassword({ token, password }) {
  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) throw ApiError.badRequest('Invalid or expired reset token');

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  await revokeAllUserSessions(user._id);
  return true;
}

async function verifyEmail(token) {
  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    emailVerificationToken: hashed,
    emailVerificationExpires: { $gt: new Date() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) throw ApiError.badRequest('Invalid or expired verification token');

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();
  return user.toPublicJSON();
}

async function resendVerification(userId) {
  const user = await User.findOne({ _id: userId }).select('+emailVerificationToken +emailVerificationExpires');
  if (!user) throw ApiError.notFound('User not found');
  if (user.isEmailVerified) throw ApiError.badRequest('Email already verified');

  const verificationToken = generateSecureToken();
  user.emailVerificationToken = crypto.createHash('sha256').update(verificationToken).digest('hex');
  user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();
  await sendVerificationEmail(user, verificationToken);
  return { sent: true };
}

async function deleteAccount(userId, password) {
  const user = await User.findById(userId).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw ApiError.badRequest('Password is incorrect');
  }
  await revokeAllUserSessions(userId);
  await User.findByIdAndDelete(userId);
  return true;
}

async function listSessions(userId) {
  return getUserSessions(userId);
}

async function revokeSessionById(userId, sessionId) {
  await require('../models/Session').findOneAndUpdate(
    { _id: sessionId, user: userId },
    { revokedAt: new Date() }
  );
}

module.exports = {
  register,
  login,
  logout,
  refresh,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  deleteAccount,
  listSessions,
  revokeSessionById,
};

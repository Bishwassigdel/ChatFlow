const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const env = require('../config/env');
const Session = require('../models/Session');

function signAccessToken(userId) {
  return jwt.sign({ sub: userId }, env.jwtAccessSecret, { expiresIn: env.jwtAccessExpires });
}

function signRefreshToken(userId) {
  return jwt.sign({ sub: userId, type: 'refresh' }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpires,
  });
}

function generateSecureToken() {
  return crypto.randomBytes(32).toString('hex');
}

function getRefreshExpiry(rememberMe = false) {
  const days = rememberMe ? 30 : 7;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function createSession(userId, { rememberMe, userAgent, ipAddress } = {}) {
  const refreshToken = signRefreshToken(userId);
  const session = await Session.create({
    user: userId,
    refreshToken,
    rememberMe: !!rememberMe,
    userAgent: userAgent || '',
    ipAddress: ipAddress || '',
    expiresAt: getRefreshExpiry(rememberMe),
  });
  return { session, refreshToken, accessToken: signAccessToken(userId) };
}

async function refreshAccessToken(refreshToken) {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, env.jwtRefreshSecret);
  } catch {
    return null;
  }

  const session = await Session.findOne({ refreshToken, revokedAt: null });
  if (!session || session.expiresAt < new Date()) return null;

  return {
    accessToken: signAccessToken(decoded.sub),
    userId: decoded.sub,
    session,
  };
}

async function revokeSession(refreshToken) {
  await Session.findOneAndUpdate({ refreshToken }, { revokedAt: new Date() });
}

async function revokeAllUserSessions(userId) {
  await Session.updateMany({ user: userId, revokedAt: null }, { revokedAt: new Date() });
}

async function getUserSessions(userId) {
  return Session.find({ user: userId, revokedAt: null, expiresAt: { $gt: new Date() } })
    .sort({ createdAt: -1 })
    .select('-refreshToken');
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  generateSecureToken,
  createSession,
  refreshAccessToken,
  revokeSession,
  revokeAllUserSessions,
  getUserSessions,
};

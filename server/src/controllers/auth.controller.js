const authService = require('../services/auth.service');

function setAuthCookies(res, refreshToken, rememberMe) {
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000,
  });
}

function clearAuthCookies(res) {
  res.clearCookie('refreshToken');
}

function getRequestMeta(req) {
  return {
    userAgent: req.headers['user-agent'] || '',
    ipAddress: req.ip || req.connection?.remoteAddress || '',
  };
}

const register = async (req, res) => {
  const result = await authService.register(req.body, getRequestMeta(req));
  setAuthCookies(res, result.refreshToken, req.body.rememberMe);
  res.status(201).json({
    success: true,
    user: result.user,
    accessToken: result.accessToken,
  });
};

const login = async (req, res) => {
  const result = await authService.login(req.body, getRequestMeta(req));
  setAuthCookies(res, result.refreshToken, req.body.rememberMe);
  res.json({ success: true, user: result.user, accessToken: result.accessToken });
};

const logout = async (req, res) => {
  await authService.logout(req.cookies?.refreshToken || req.body.refreshToken);
  clearAuthCookies(res);
  res.json({ success: true });
};

const refresh = async (req, res) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  const result = await authService.refresh(token);
  res.json({ success: true, accessToken: result.accessToken, user: result.user });
};

const me = async (req, res) => {
  res.json({ success: true, user: req.user.toPublicJSON() });
};

const updateProfile = async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  res.json({ success: true, user });
};

const changePassword = async (req, res) => {
  await authService.changePassword(req.user._id, req.body);
  clearAuthCookies(res);
  res.json({ success: true, message: 'Password changed. Please log in again.' });
};

const forgotPassword = async (req, res) => {
  await authService.forgotPassword(req.body.email);
  res.json({ success: true, message: 'If that email exists, a reset link was sent.' });
};

const resetPassword = async (req, res) => {
  await authService.resetPassword(req.body);
  res.json({ success: true, message: 'Password reset successful' });
};

const verifyEmail = async (req, res) => {
  const user = await authService.verifyEmail(req.body.token);
  res.json({ success: true, user });
};

const resendVerification = async (req, res) => {
  await authService.resendVerification(req.user._id);
  res.json({ success: true, message: 'Verification email sent' });
};

const deleteAccount = async (req, res) => {
  await authService.deleteAccount(req.user._id, req.body.password);
  clearAuthCookies(res);
  res.json({ success: true });
};

const listSessions = async (req, res) => {
  const sessions = await authService.listSessions(req.user._id);
  res.json({ success: true, sessions });
};

const revokeSession = async (req, res) => {
  await authService.revokeSessionById(req.user._id, req.params.sessionId);
  res.json({ success: true });
};

module.exports = {
  register,
  login,
  logout,
  refresh,
  me,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  deleteAccount,
  listSessions,
  revokeSession,
};

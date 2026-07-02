const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const authController = require('../controllers/auth.controller');
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
  verifyEmailSchema,
} = require('../validators/auth.validator');

const router = express.Router();

router.post('/register', authLimiter, validate(registerSchema), asyncHandler(authController.register));
router.post('/login', authLimiter, validate(loginSchema), asyncHandler(authController.login));
router.post('/logout', asyncHandler(authController.logout));
router.post('/refresh', asyncHandler(authController.refresh));
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), asyncHandler(authController.forgotPassword));
router.post('/reset-password', validate(resetPasswordSchema), asyncHandler(authController.resetPassword));
router.post('/verify-email', validate(verifyEmailSchema), asyncHandler(authController.verifyEmail));

router.get('/me', protect, asyncHandler(authController.me));
router.patch('/profile', protect, validate(updateProfileSchema), asyncHandler(authController.updateProfile));
router.post('/change-password', protect, validate(changePasswordSchema), asyncHandler(authController.changePassword));
router.post('/resend-verification', protect, asyncHandler(authController.resendVerification));
router.delete('/account', protect, asyncHandler(authController.deleteAccount));
router.get('/sessions', protect, asyncHandler(authController.listSessions));
router.delete('/sessions/:sessionId', protect, asyncHandler(authController.revokeSession));

module.exports = router;

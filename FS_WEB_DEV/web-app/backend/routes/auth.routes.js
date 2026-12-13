const express = require('express');
const authController = require('../controllers/auth.controller');
const { optionalAuth, requireAuth } = require('../middlewares/auth.middleware');
const { authRateLimiter, authEmailRateLimiter } = require('../middlewares/rateLimit.middleware');
const {
  validateRegisterRequest,
  validateLoginRequest,
  validateForgotPasswordRequest,
  validateResetPasswordRequest,
  validateVerifyEmailRequest,
  validateUpdateProfileRequest,
  validateChangePasswordRequest
} = require('../middlewares/security.middleware');

const router = express.Router();

router.post('/register', authRateLimiter, validateRegisterRequest, (req, res, next) => authController.register(req, res, next));
router.post('/login', authRateLimiter, validateLoginRequest, (req, res, next) => authController.login(req, res, next));
router.post('/logout', (req, res, next) => authController.logout(req, res, next));
router.get('/me', optionalAuth, (req, res) => authController.me(req, res));

router.put('/profile', requireAuth, validateUpdateProfileRequest, (req, res, next) => authController.updateProfile(req, res, next));
router.post('/change-password', requireAuth, authRateLimiter, validateChangePasswordRequest, (req, res, next) => authController.changePassword(req, res, next));
router.post('/resend-verification', requireAuth, authEmailRateLimiter, (req, res, next) => authController.resendVerification(req, res, next));

router.post('/verify-email', authRateLimiter, validateVerifyEmailRequest, (req, res, next) => authController.verifyEmail(req, res, next));
router.post('/forgot-password', authEmailRateLimiter, validateForgotPasswordRequest, (req, res, next) => authController.forgotPassword(req, res, next));
router.post('/reset-password', authRateLimiter, validateResetPasswordRequest, (req, res, next) => authController.resetPassword(req, res, next));

module.exports = router;

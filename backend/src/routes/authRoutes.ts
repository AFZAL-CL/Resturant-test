import express from 'express';
import { register, login, refreshToken, logout, forgotPassword, resetPassword, me } from '../controllers/authController';
import { authenticate } from '../middleware/authMiddleware';
import { authLimiter } from '../middleware/rateLimiter';
import { validateRequest } from '../middleware/validateRequest';
import { registerSchema, loginSchema, refreshTokenSchema, forgotPasswordSchema, resetPasswordSchema } from '../validators/auth.validator';

const router = express.Router();

router.post('/register', authLimiter, validateRequest({ body: registerSchema }), register);
router.post('/login', authLimiter, validateRequest({ body: loginSchema }), login);
router.post('/refresh-token', validateRequest({ body: refreshTokenSchema }), refreshToken);
router.post('/logout', authenticate, logout);
router.post('/forgot-password', authLimiter, validateRequest({ body: forgotPasswordSchema }), forgotPassword);
router.post('/reset-password', authLimiter, validateRequest({ body: resetPasswordSchema }), resetPassword);
router.get('/me', authenticate, me);

export default router;

import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { AuthService } from '../services/authService';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import logger from '../utils/logger';

// ============================================================
// Auth Controller — Thin HTTP layer, delegates to AuthService
// ============================================================

export const register = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, phone, password, role, driverDetails } = req.body;

    const result = await AuthService.register({
        name, email, phone, password, role, driverDetails,
    });

    logger.info('User registered', { userId: result.user._id, role: result.user.role });

    ApiResponse.created(res, {
        user: {
            id: result.user._id,
            name: result.user.name,
            email: result.user.email,
            phone: result.user.phone,
            role: result.user.role,
        },
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
    }, 'Account created successfully');
});

export const login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const result = await AuthService.login(email, password);

    logger.info('User logged in', { userId: result.user._id });

    ApiResponse.success(res, {
        user: {
            id: result.user._id,
            name: result.user.name,
            email: result.user.email,
            phone: result.user.phone,
            role: result.user.role,
        },
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
    });
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken: token } = req.body;

    const result = await AuthService.refreshAccessToken(token);

    ApiResponse.success(res, {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
    });
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (req.user?.id) {
        await AuthService.logout(req.user.id);
    }
    ApiResponse.message(res, 'Logged out successfully');
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    // Generate token but don't reveal whether the email exists for security
    const { token, hashedToken, expires } = AuthService.generateResetToken();

    const User = (await import('../models/User')).default;
    const user = await User.findOne({ email });

    if (user) {
        user.passwordResetToken = hashedToken;
        user.passwordResetExpires = expires;
        await user.save();

        // Email would be sent here with the token
        const { EmailService } = await import('../services/emailService');
        await EmailService.sendPasswordReset(email, `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`);
    }

    // Always return success to prevent email enumeration
    ApiResponse.message(res, 'If an account exists with that email, a reset link has been sent.');
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const { token, password } = req.body;

    const crypto = await import('crypto');
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const User = (await import('../models/User')).default;
    const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
        return ApiResponse.error(res, 400, 'Invalid or expired reset token', 'INVALID_TOKEN');
    }

    user.password = await AuthService.hashPassword(password);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    await user.save();

    ApiResponse.message(res, 'Password reset successfully. You can now login.');
});

export const me = asyncHandler(async (req: AuthRequest, res: Response) => {
    const User = (await import('../models/User')).default;
    const user = await User.findById(req.user?.id).select('-password -refreshToken -passwordResetToken -emailVerificationToken');

    if (!user) {
        return ApiResponse.error(res, 404, 'User not found', 'NOT_FOUND');
    }

    ApiResponse.success(res, user);
});

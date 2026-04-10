import { Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export const getLoyaltyPoints = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const user = await User.findById(userId);

    if (!user) throw ApiError.notFound('User');
    return ApiResponse.success(res, { points: user.loyaltyPoints });
});

export const redeemPoints = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const { pointsToRedeem } = req.body;

    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User');

    if (user.loyaltyPoints < pointsToRedeem) {
        throw ApiError.badRequest('Insufficient points.');
    }

    user.loyaltyPoints -= pointsToRedeem;
    await user.save();

    return ApiResponse.success(res, { message: 'Points redeemed successfully', remainingPoints: user.loyaltyPoints });
});

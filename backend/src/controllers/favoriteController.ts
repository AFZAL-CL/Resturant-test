import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Favorite from '../models/Favorite';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';

// ============================================================
// Favorite Controller
// ============================================================

export const toggleFavorite = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const { menuItemId } = req.params;

    const existing = await Favorite.findOne({ userId, menuItemId });

    if (existing) {
        await Favorite.findByIdAndDelete(existing._id);
        ApiResponse.message(res, 'Removed from favorites');
    } else {
        await Favorite.create({ userId, menuItemId });
        ApiResponse.message(res, 'Added to favorites');
    }
});

export const getFavorites = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const total = await Favorite.countDocuments({ userId });
    const favorites = await Favorite.find({ userId })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('menuItemId');

    ApiResponse.paginated(res, favorites, total, page, limit);
});

export const checkFavorite = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const { menuItemId } = req.params;

    const existing = await Favorite.findOne({ userId, menuItemId });
    ApiResponse.success(res, { isFavorite: !!existing });
});

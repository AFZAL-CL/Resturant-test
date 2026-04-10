import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Review from '../models/Review';
import Order from '../models/Order';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';

// ============================================================
// Review Controller
// ============================================================

export const createReview = asyncHandler(async (req: AuthRequest, res: Response) => {
    const customerId = req.user?.id;
    const { orderId, branchId, rating, comment, itemRatings } = req.body;

    // Verify order belongs to user and is completed
    const order = await Order.findOne({ _id: orderId, customerId, status: 'completed' });
    if (!order) {
        throw ApiError.badRequest('Can only review completed orders');
    }

    // Check if already reviewed
    const existing = await Review.findOne({ orderId });
    if (existing) {
        throw ApiError.conflict('You have already reviewed this order');
    }

    const review = await Review.create({
        orderId, customerId, branchId, rating, comment, itemRatings,
    });

    ApiResponse.created(res, review, 'Review submitted');
});

export const getReviewsByBranch = asyncHandler(async (req: Request, res: Response) => {
    const { branchId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const query = { branchId, status: 'approved' };
    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('customerId', 'name');

    ApiResponse.paginated(res, reviews, total, page, limit);
});

export const moderateReview = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { status, adminReply } = req.body;

    const review = await Review.findByIdAndUpdate(
        id,
        { status, adminReply, moderatedAt: new Date() },
        { new: true }
    );

    if (!review) throw ApiError.notFound('Review');
    ApiResponse.success(res, review, 'Review moderated');
});

export const getPendingReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const query = { status: 'pending' };
    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('customerId', 'name email')
        .populate('orderId', 'type total');

    ApiResponse.paginated(res, reviews, total, page, limit);
});

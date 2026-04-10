import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Coupon from '../models/Coupon';
import Order from '../models/Order';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';

// ============================================================
// Coupon Controller
// ============================================================

export const createCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
    const coupon = await Coupon.create(req.body);
    ApiResponse.created(res, coupon, 'Coupon created');
});

export const getCoupons = asyncHandler(async (req: AuthRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const total = await Coupon.countDocuments();
    const coupons = await Coupon.find()
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

    ApiResponse.paginated(res, coupons, total, page, limit);
});

export const getCouponById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) throw ApiError.notFound('Coupon');
    ApiResponse.success(res, coupon);
});

export const updateCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!coupon) throw ApiError.notFound('Coupon');
    ApiResponse.success(res, coupon, 'Coupon updated');
});

export const deleteCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) throw ApiError.notFound('Coupon');
    ApiResponse.message(res, 'Coupon deleted');
});

export const validateCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { code, orderTotal } = req.body;
    const customerId = req.user?.id;

    const coupon = await Coupon.findOne({
        code: code.toUpperCase(),
        isActive: true,
        validFrom: { $lte: new Date() },
        validUntil: { $gte: new Date() },
    });

    if (!coupon) {
        throw ApiError.badRequest('Invalid or expired coupon code');
    }

    // Check usage limits
    if (coupon.maxUses !== -1 && coupon.usedCount >= coupon.maxUses) {
        throw ApiError.badRequest('Coupon usage limit reached');
    }

    if (customerId) {
        const userUsage = coupon.usedByUsers.filter(u => u.userId.toString() === customerId).length;
        if (userUsage >= coupon.perUserLimit) {
            throw ApiError.badRequest('You have already used this coupon');
        }

        if (coupon.firstOrderOnly) {
            const orderCount = await Order.countDocuments({ customerId, isDeleted: { $ne: true } });
            if (orderCount > 0) {
                throw ApiError.badRequest('This coupon is only valid for first orders');
            }
        }
    }

    if (orderTotal < coupon.minOrderValue) {
        throw ApiError.badRequest(`Minimum order value of ₹${coupon.minOrderValue} required`);
    }

    let discount: number;
    if (coupon.discountType === 'flat') {
        discount = Math.min(coupon.amount, orderTotal);
    } else {
        discount = Math.min((orderTotal * coupon.amount) / 100, orderTotal);
    }

    ApiResponse.success(res, {
        valid: true,
        code: coupon.code,
        discountType: coupon.discountType,
        discount: Math.round(discount * 100) / 100,
        message: `₹${discount.toFixed(2)} off applied!`,
    });
});

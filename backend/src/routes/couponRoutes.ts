import express from 'express';
import {
    createCoupon, getCoupons, getCouponById, updateCoupon,
    deleteCoupon, validateCoupon,
} from '../controllers/couponController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createCouponSchema, validateCouponSchema } from '../validators/user.validator';

const router = express.Router();

// Customer
router.post('/validate', authenticate, validateRequest({ body: validateCouponSchema }), validateCoupon);

// Admin
router.post('/', authenticate, authorize('admin', 'manager'), validateRequest({ body: createCouponSchema }), createCoupon);
router.get('/', authenticate, authorize('admin', 'manager'), getCoupons);
router.get('/:id', authenticate, authorize('admin', 'manager'), getCouponById);
router.put('/:id', authenticate, authorize('admin', 'manager'), updateCoupon);
router.delete('/:id', authenticate, authorize('admin'), deleteCoupon);

export default router;

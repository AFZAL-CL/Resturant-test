import express from 'express';
import {
    getDriverOrders, verifyDriverOtp, updateDriverStatus, getDriverEarnings
} from '../controllers/driverController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { verifyDeliveryOtpSchema } from '../validators/delivery.validator';
// Reusing delivery validator for verify OTP

const router = express.Router();

router.use(authenticate, authorize('driver'));

router.get('/orders', getDriverOrders);
router.get('/earnings', getDriverEarnings);
router.post('/status', updateDriverStatus);
router.post('/verify-otp/:orderId', validateRequest({ body: verifyDeliveryOtpSchema }), verifyDriverOtp);
// Note: verifyDriverOtp might be redundant if we use deliveryRoutes for everything, but keeping for backward compat if needed.

export default router;

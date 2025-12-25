import express from 'express';
import { getDriverOrders, verifyDriverOtp, updateDriverStatus, getDriverEarnings } from '../controllers/driverController';
import { verifyToken, authorizeRole } from '../middleware/authMiddleware';

const router = express.Router();

// All routes require 'driver' role
router.use(verifyToken, authorizeRole(['driver']));

router.get('/orders', getDriverOrders);
router.post('/orders/:orderId/verify-otp', verifyDriverOtp);
router.put('/status', updateDriverStatus);
router.get('/earnings', getDriverEarnings);

export default router;

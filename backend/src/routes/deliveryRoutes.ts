import express from 'express';
import {
    assignDriver, getAvailableJobs, getCurrentJob, acceptJob,
    toggleAvailability, verifyDeliveryOtp, updateDriverLocation, rejectOrder, getDeliveryStatus
} from '../controllers/deliveryController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { assignDriverSchema, verifyDeliveryOtpSchema, updateDriverLocationSchema } from '../validators/delivery.validator';

const router = express.Router();

// Public or Authenticated Customer
router.get('/:orderId/status', getDeliveryStatus);

// Authenticated Routes
router.use(authenticate);

// Admin/Manager
router.post('/assign', authorize('admin', 'manager'), validateRequest({ body: assignDriverSchema }), assignDriver);

// Driver Routes
router.get('/jobs', authorize('driver'), getAvailableJobs);
router.get('/current', authorize('driver'), getCurrentJob);
router.post('/jobs/:orderId/accept', authorize('driver'), acceptJob);
router.post('/jobs/:orderId/reject', authorize('driver'), rejectOrder);
router.post('/availability', authorize('driver'), toggleAvailability);
router.post('/verify/:orderId', authorize('driver', 'admin'), validateRequest({ body: verifyDeliveryOtpSchema }), verifyDeliveryOtp);
router.post('/location', authorize('driver'), validateRequest({ body: updateDriverLocationSchema }), updateDriverLocation);

export default router;

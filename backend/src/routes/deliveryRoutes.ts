import express from 'express';
import {
    assignDriver,
    updateDriverLocation,
    getDeliveryStatus,
    getAvailableJobs,
    getCurrentJob,
    acceptJob,
    verifyDeliveryOtp,
    toggleAvailability,
    rejectOrder
} from '../controllers/deliveryController';
import { verifyToken, authorizeRole, optionalVerifyToken } from '../middleware/authMiddleware';

const router = express.Router();

// Admin/Manager assigns driver
router.post('/assign', verifyToken, authorizeRole(['admin', 'manager']), assignDriver);

// Driver Routes
router.get('/jobs', verifyToken, authorizeRole(['driver']), getAvailableJobs);
router.get('/current-job', verifyToken, authorizeRole(['driver']), getCurrentJob);
router.post('/jobs/:orderId/accept', verifyToken, authorizeRole(['driver']), acceptJob);
router.post('/jobs/:orderId/reject', verifyToken, authorizeRole(['driver']), rejectOrder);
router.post('/jobs/:orderId/verify-otp', verifyToken, authorizeRole(['driver']), verifyDeliveryOtp);
router.post('/location', verifyToken, authorizeRole(['driver']), updateDriverLocation);
router.post('/toggle-availability', verifyToken, authorizeRole(['driver']), toggleAvailability);

// Customer/Admin/Manager tracks delivery
router.get('/:orderId', optionalVerifyToken, getDeliveryStatus);

export default router;

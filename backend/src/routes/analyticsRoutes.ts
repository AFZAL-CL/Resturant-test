import express from 'express';
import {
    getDashboardStats, getRevenueAnalytics, getPeakHourAnalytics, getDriverPerformance
} from '../controllers/analyticsController';
import { authenticate, authorize } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticate, authorize('admin', 'manager'));

router.get('/dashboard', getDashboardStats);
router.get('/revenue', getRevenueAnalytics);
router.get('/peak-hours', getPeakHourAnalytics);
router.get('/drivers', getDriverPerformance);

export default router;

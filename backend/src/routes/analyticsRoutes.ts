import express from 'express';
import { getDashboardStats, getRevenueAnalytics, getPeakHourAnalytics, getDriverPerformance } from '../controllers/analyticsController';
import { verifyToken, authorizeRole } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/dashboard', verifyToken, authorizeRole(['admin', 'manager']), getDashboardStats);
router.get('/revenue', verifyToken, authorizeRole(['admin', 'manager']), getRevenueAnalytics);
router.get('/peak-hours', verifyToken, authorizeRole(['admin', 'manager']), getPeakHourAnalytics);
router.get('/drivers', verifyToken, authorizeRole(['admin', 'manager']), getDriverPerformance);

export default router;

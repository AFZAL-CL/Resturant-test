import express from 'express';
import { getLoyaltyPoints, redeemPoints } from '../controllers/loyaltyController';
import { verifyToken, authorizeRole } from '../middleware/authMiddleware';

const router = express.Router();

// Customer can view and redeem points
router.get('/', verifyToken, getLoyaltyPoints);
router.post('/redeem', verifyToken, redeemPoints);

export default router;

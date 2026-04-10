import express from 'express';
import { getLoyaltyPoints, redeemPoints } from '../controllers/loyaltyController';
import { authenticate } from '../middleware/authMiddleware';
// Add validation for redeem
import { validateRequest } from '../middleware/validateRequest';
import { z } from 'zod';

const router = express.Router();

router.use(authenticate);

router.get('/', getLoyaltyPoints);
router.post('/redeem', validateRequest({
    body: z.object({
        pointsToRedeem: z.number().min(1)
    })
}), redeemPoints);

export default router;

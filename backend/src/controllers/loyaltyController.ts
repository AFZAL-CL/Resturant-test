import { Request, Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';

export const getLoyaltyPoints = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ points: user.loyaltyPoints });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching loyalty points', error });
    }
};

export const redeemPoints = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        const { pointsToRedeem } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.loyaltyPoints < pointsToRedeem) {
            return res.status(400).json({ message: 'Insufficient points.' });
        }

        // Logic to apply redemption (e.g. generate a coupon code or credit)
        // For now, just deduct points
        user.loyaltyPoints -= pointsToRedeem;
        await user.save();

        res.json({ message: 'Points redeemed successfully', remainingPoints: user.loyaltyPoints });
    } catch (error) {
        res.status(500).json({ message: 'Error redeeming points', error });
    }
};

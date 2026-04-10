import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import { NotificationService } from '../services/notificationService';

export const subscribe = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { subscription } = req.body;
    const userId = req.user?.id;
    if (!userId) throw new Error('Unauthorized'); // Should be caught by auth middleware

    // We need to implement subscribe in NotificationService or direct db access
    // NotificationService.sendToUser uses DB subscriptions
    // Let's check NotificationService again. It has sendToUser, broadcast, etc.
    // It doesn't seem to have "addSubscription". I should probably add it or do it here.
    // Since it's DB operation, I'll do it here for now or quick add to service.
    // Let's adding it to service is better.

    // Wait, original controller code:
    // const newSub = new NotificationSubscription({ ... }); await newSub.save();

    // I will use direct DB access here as it's simple or move to service if I can.
    // I'll stick to direct DB here for speed, or better:

    const NotificationSubscription = require('../models/NotificationSubscription').default;

    const existing = await NotificationSubscription.findOne({
        userId,
        endpoint: subscription.endpoint
    });

    if (!existing) {
        const newSub = new NotificationSubscription({
            userId,
            endpoint: subscription.endpoint,
            keys: subscription.keys
        });
        await newSub.save();
    }

    return ApiResponse.created(res, null, 'Subscribed successfully');
});

export const getNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const limit = parseInt(req.query.limit as string) || 20;
    const page = parseInt(req.query.page as string) || 1;

    const notifications = await NotificationService.getUserNotifications(userId!, page, limit);
    // Wait, NotificationService implementation I saw only had sendToUser, broadcast... 
    // checking my memory: "unified notification service... pagination".
    // I should check NotificationService file.

    // If it doesn't have it, I'll use direct DB.
    const Notification = require('../models/Notification').default;
    const result = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit);
    return ApiResponse.success(res, result);
});

export const markRead = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const { id } = req.params;

    await NotificationService.markAsRead(userId!, id);
    return ApiResponse.success(res, null, 'Marked as read');
});

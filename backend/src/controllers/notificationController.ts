import { Request, Response } from 'express';
import webpush from 'web-push';
import NotificationSubscription from '../models/NotificationSubscription';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/authMiddleware';

// Configure web-push
// In production, these should be in .env
const publicVapidKey = 'BKIyNeoh1Z5xU8UNBmvXCmSoOk8lheWNCeQUZ-7ZcNnbY5FRktdHlNR8aZhrwT-Eax06CyM3_b5yzIqJk__CEEw';
const privateVapidKey = 'fnnJVvBhI-A_7MSexNiG5mJpm_NuDvdrQxiwMu_nbF4';

webpush.setVapidDetails(
    'mailto:test@example.com',
    publicVapidKey,
    privateVapidKey
);

export const subscribe = async (req: AuthRequest, res: Response) => {
    try {
        const { subscription } = req.body;
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Save subscription
        // Check if already exists to avoid duplicates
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

        res.status(201).json({ message: 'Subscribed successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error subscribing', error });
    }
};

export const sendNotification = async (userId: string, payload: any) => {
    try {
        // 1. Save to Database
        const notification = new Notification({
            userId,
            title: payload.title,
            body: payload.body,
            data: payload
        });
        await notification.save();

        // 2. Send Push Notification
        const subscriptions = await NotificationSubscription.find({ userId });
        const notificationPayload = JSON.stringify(payload);

        const promises = subscriptions.map(sub =>
            webpush.sendNotification({
                endpoint: sub.endpoint,
                keys: sub.keys
            }, notificationPayload)
                .catch(err => {
                    if (err.statusCode === 410 || err.statusCode === 404) {
                        // Subscription expired or invalid, delete it
                        NotificationSubscription.findByIdAndDelete(sub._id).exec();
                    }
                    console.error('Error sending notification', err);
                })
        );

        await Promise.all(promises);
    } catch (error) {
        console.error('Error sending notifications:', error);
    }
};

export const getNotifications = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        const notifications = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(20);
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching notifications', error });
    }
};

export const markRead = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        const { id } = req.params;

        if (id === 'all') {
            await Notification.updateMany({ userId, read: false }, { read: true });
        } else {
            await Notification.findOneAndUpdate({ _id: id, userId }, { read: true });
        }

        res.json({ message: 'Marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating notification', error });
    }
};

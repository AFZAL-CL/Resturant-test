import webpush from 'web-push';
import config from '../config';
import NotificationSubscription from '../models/NotificationSubscription';
import Notification from '../models/Notification';
import User from '../models/User';
import logger from '../utils/logger';

// ============================================================
// Notification Service — Unified push + in-app notifications
// ============================================================

// Configure VAPID from environment
if (config.vapidPublicKey && config.vapidPrivateKey) {
    webpush.setVapidDetails(
        config.vapidEmail,
        config.vapidPublicKey,
        config.vapidPrivateKey
    );
}

export class NotificationService {

    // Send notification to a specific user (in-app + push)
    static async sendToUser(
        userId: string,
        title: string,
        body: string,
        data?: any
    ): Promise<void> {
        // Check user notification preferences
        const user = await User.findById(userId);
        if (!user) return;

        // Save in-app notification
        await Notification.create({
            userId,
            title,
            body,
            data,
        });

        // Send web push
        const subscriptions = await NotificationSubscription.find({ userId, type: 'web-push' });
        const pushPayload = JSON.stringify({ title, body, data });

        for (const sub of subscriptions) {
            try {
                await webpush.sendNotification(
                    {
                        endpoint: sub.endpoint,
                        keys: {
                            p256dh: sub.keys.p256dh,
                            auth: sub.keys.auth,
                        },
                    },
                    pushPayload
                );
            } catch (err: any) {
                if (err.statusCode === 410 || err.statusCode === 404) {
                    // Subscription expired — remove it
                    await NotificationSubscription.findByIdAndDelete(sub._id);
                    logger.info('Removed expired push subscription', { subscriptionId: sub._id });
                } else {
                    logger.error('Push notification failed', {
                        userId,
                        error: err.message,
                    });
                }
            }
        }
    }

    // Broadcast notification to all users or specific role
    static async broadcast(
        title: string,
        body: string,
        data?: any,
        role?: string
    ): Promise<number> {
        const query: any = { isDeleted: { $ne: true } };
        if (role) query.role = role;

        const users = await User.find(query).select('_id');
        let sent = 0;

        for (const user of users) {
            try {
                await NotificationService.sendToUser(user._id.toString(), title, body, data);
                sent++;
            } catch (err) {
                logger.error('Broadcast notification failed for user', {
                    userId: user._id,
                    error: (err as Error).message,
                });
            }
        }

        return sent;
    }

    // Get user notifications with pagination
    static async getUserNotifications(
        userId: string,
        page: number = 1,
        limit: number = 20
    ): Promise<{ notifications: any[]; total: number; unreadCount: number }> {
        const total = await Notification.countDocuments({ userId });
        const unreadCount = await Notification.countDocuments({ userId, read: false });
        const notifications = await Notification.find({ userId })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        return { notifications, total, unreadCount };
    }

    // Mark notification as read
    static async markAsRead(notificationId: string, userId: string): Promise<void> {
        await Notification.findOneAndUpdate(
            { _id: notificationId, userId },
            { read: true }
        );
    }

    // Mark all notifications as read
    static async markAllAsRead(userId: string): Promise<void> {
        await Notification.updateMany(
            { userId, read: false },
            { read: true }
        );
    }
}

export default NotificationService;

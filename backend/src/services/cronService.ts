import cron from 'node-cron';
import Table from '../models/Table';
import Reservation from '../models/Reservation';
import User from '../models/User';
import Order from '../models/Order';
import logger from '../utils/logger';

// ============================================================
// Cron Service — Scheduled background jobs
// ============================================================

export class CronService {

    static init(): void {
        // 1. Clear expired table locks — every 2 minutes
        cron.schedule('*/2 * * * *', async () => {
            try {
                const result = await Table.updateMany(
                    { lockExpiresAt: { $lte: new Date() }, lockedBy: { $ne: null } },
                    { $unset: { lockedBy: 1, lockExpiresAt: 1 } }
                );
                if (result.modifiedCount > 0) {
                    logger.info(`Cleared ${result.modifiedCount} expired table locks`);
                }
            } catch (err) {
                logger.error('Cron: clear table locks failed', { error: (err as Error).message });
            }
        });

        // 2. Mark no-show reservations — every 15 minutes
        cron.schedule('*/15 * * * *', async () => {
            try {
                const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
                const result = await Reservation.updateMany(
                    {
                        status: 'confirmed',
                        startTime: { $lte: thirtyMinutesAgo },
                    },
                    { status: 'no-show' }
                );
                if (result.modifiedCount > 0) {
                    logger.info(`Marked ${result.modifiedCount} reservations as no-show`);
                }
            } catch (err) {
                logger.error('Cron: mark no-show reservations failed', { error: (err as Error).message });
            }
        });

        // 3. Mark drivers offline after 2 hours inactive — every 30 minutes
        cron.schedule('*/30 * * * *', async () => {
            try {
                const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
                const result = await User.updateMany(
                    {
                        role: 'driver',
                        'driverDetails.isAvailable': true,
                        updatedAt: { $lte: twoHoursAgo },
                    },
                    { 'driverDetails.isAvailable': false }
                );
                if (result.modifiedCount > 0) {
                    logger.info(`Marked ${result.modifiedCount} inactive drivers as offline`);
                }
            } catch (err) {
                logger.error('Cron: mark inactive drivers failed', { error: (err as Error).message });
            }
        });

        // 4. Auto-cleanup dirty tables after 15 minutes — every 5 minutes
        cron.schedule('*/5 * * * *', async () => {
            try {
                const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
                const result = await Table.updateMany(
                    {
                        status: 'dirty',
                        updatedAt: { $lte: fifteenMinutesAgo },
                    },
                    { status: 'available' }
                );
                if (result.modifiedCount > 0) {
                    logger.info(`Auto-cleaned ${result.modifiedCount} dirty tables`);
                }
            } catch (err) {
                logger.error('Cron: auto-clean dirty tables failed', { error: (err as Error).message });
            }
        });

        // 5. Cancel stale pending orders older than 30 minutes — every 10 minutes
        cron.schedule('*/10 * * * *', async () => {
            try {
                const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
                const result = await Order.updateMany(
                    {
                        status: 'pending',
                        paymentStatus: 'pending',
                        createdAt: { $lte: thirtyMinutesAgo },
                        isDeleted: { $ne: true },
                    },
                    {
                        status: 'cancelled',
                        cancellationReason: 'Auto-cancelled: No payment received within 30 minutes',
                    }
                );
                if (result.modifiedCount > 0) {
                    logger.info(`Auto-cancelled ${result.modifiedCount} stale pending orders`);
                }
            } catch (err) {
                logger.error('Cron: cancel stale orders failed', { error: (err as Error).message });
            }
        });

        logger.info('✅ Cron jobs initialized');
    }
}

export default CronService;

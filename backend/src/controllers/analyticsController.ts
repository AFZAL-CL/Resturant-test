import { Request, Response } from 'express';
import Order from '../models/Order';
import User from '../models/User';

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        const { branchId } = req.query;
        const query: any = {};
        if (branchId) query.branchId = branchId;

        // Parallelize queries for performance
        const [
            totalSalesResult,
            totalOrders,
            activeOrders,
            totalCustomers
        ] = await Promise.all([
            Order.aggregate([
                { $match: { ...query, status: { $ne: 'cancelled' } } },
                { $group: { _id: null, total: { $sum: '$total' } } }
            ]),
            Order.countDocuments(query),
            Order.countDocuments({ ...query, status: { $in: ['pending', 'preparing', 'ready', 'out_for_delivery'] } }),
            User.countDocuments({ role: 'customer' }) // Total customers might be global, or filtered if we link customers to branches (usually global)
        ]);

        const totalSales = totalSalesResult.length > 0 ? totalSalesResult[0].total : 0;

        res.json({
            totalSales,
            totalOrders,
            activeOrders,
            totalCustomers
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ message: 'Error fetching dashboard stats', error });
    }
};

export const getRevenueAnalytics = async (req: Request, res: Response) => {
    try {
        const { branchId, period } = req.query; // period: 'today', 'week', 'month'
        const query: any = { status: { $ne: 'cancelled' } };
        if (branchId) query.branchId = branchId;

        const now = new Date();
        let startDate = new Date();

        if (period === 'today') {
            startDate.setHours(0, 0, 0, 0);
        } else if (period === 'week') {
            startDate.setDate(now.getDate() - 7);
        } else if (period === 'month') {
            startDate.setMonth(now.getMonth() - 1);
        }

        query.createdAt = { $gte: startDate };

        // Aggregate revenue by type
        const revenueByType = await Order.aggregate([
            { $match: query },
            { $group: { _id: '$type', total: { $sum: '$total' }, count: { $sum: 1 } } }
        ]);

        // Aggregate revenue over time (for charts)
        // Group by day for week/month, by hour for today
        const groupBy = period === 'today' ? { $hour: '$createdAt' } : { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };

        const revenueOverTime = await Order.aggregate([
            { $match: query },
            { $group: { _id: groupBy, total: { $sum: '$total' } } },
            { $sort: { _id: 1 } }
        ]);

        res.json({ revenueByType, revenueOverTime });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching revenue analytics', error });
    }
};

export const getPeakHourAnalytics = async (req: Request, res: Response) => {
    try {
        const { branchId } = req.query;
        const query: any = {};
        if (branchId) query.branchId = branchId;

        const peakHours = await Order.aggregate([
            { $match: query },
            { $group: { _id: { $hour: '$createdAt' }, count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json(peakHours);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching peak hour analytics', error });
    }
};

export const getDriverPerformance = async (req: Request, res: Response) => {
    try {
        const driverStats = await Order.aggregate([
            { $match: { type: 'delivery', status: { $in: ['delivered', 'completed'] }, driverId: { $exists: true } } },
            {
                $group: {
                    _id: '$driverId',
                    totalDeliveries: { $sum: 1 },
                    totalEarnings: { $sum: '$deliveryFee' }, // Assuming fee goes to driver
                    avgDeliveryTime: {
                        $avg: {
                            $divide: [
                                { $subtract: ['$deliveryDetails.deliveredAt', '$deliveryDetails.assignedAt'] },
                                60000
                            ]
                        }
                    }
                }
            },
            { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'driver' } },
            { $unwind: '$driver' },
            {
                $project: {
                    name: '$driver.name',
                    totalDeliveries: 1,
                    totalEarnings: 1,
                    avgDeliveryTime: { $round: ['$avgDeliveryTime', 0] }
                }
            },
            { $sort: { totalDeliveries: -1 } }
        ]);

        res.json(driverStats);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching driver performance', error });
    }
};

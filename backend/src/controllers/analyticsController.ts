import { Request, Response } from 'express';
import Order from '../models/Order';
import User from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';

export const getDashboardStats = asyncHandler(async (req: Request, res: Response) => {
    const { branchId } = req.query;
    const query: any = {};
    if (branchId) query.branchId = branchId;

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
        User.countDocuments({ role: 'customer' })
    ]);

    const totalSales = totalSalesResult.length > 0 ? totalSalesResult[0].total : 0;

    return ApiResponse.success(res, {
        totalSales,
        totalOrders,
        activeOrders,
        totalCustomers
    });
});

export const getRevenueAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const { branchId, period } = req.query;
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

    const revenueByType = await Order.aggregate([
        { $match: query },
        { $group: { _id: '$type', total: { $sum: '$total' }, count: { $sum: 1 } } }
    ]);

    const groupBy = period === 'today' ? { $hour: '$createdAt' } : { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };

    const revenueOverTime = await Order.aggregate([
        { $match: query },
        { $group: { _id: groupBy, total: { $sum: '$total' } } },
        { $sort: { _id: 1 } }
    ]);

    return ApiResponse.success(res, { revenueByType, revenueOverTime });
});

export const getPeakHourAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const { branchId } = req.query;
    const query: any = {};
    if (branchId) query.branchId = branchId;

    const peakHours = await Order.aggregate([
        { $match: query },
        { $group: { _id: { $hour: '$createdAt' }, count: { $sum: 1 } } },
        { $sort: { count: -1 } }
    ]);

    return ApiResponse.success(res, peakHours);
});

export const getDriverPerformance = asyncHandler(async (req: Request, res: Response) => {
    const driverStats = await Order.aggregate([
        { $match: { type: 'delivery', status: { $in: ['delivered', 'completed'] }, driverId: { $exists: true } } },
        {
            $group: {
                _id: '$driverId',
                totalDeliveries: { $sum: 1 },
                totalEarnings: { $sum: '$deliveryFee' },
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

    return ApiResponse.success(res, driverStats);
});

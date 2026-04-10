import { Response } from 'express';
import Order from '../models/Order';
import User from '../models/User';
import DeliveryService from '../services/deliveryService';
import { AuthRequest } from '../middleware/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export const getDriverOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driverId = req.user?.id;
    const { type } = req.query;
    const query: any = { driverId };

    if (type === 'history') {
        query.status = { $in: ['delivered', 'completed'] };
    } else {
        query.status = { $in: ['ready', 'out_for_delivery', 'picked_up'] };
    }

    const orders = await Order.find(query)
        .populate('customerId', 'name phone')
        .sort({ createdAt: -1 });

    return ApiResponse.success(res, orders);
});

export const verifyDriverOtp = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { orderId } = req.params;
    const { otp } = req.body;
    const driverId = req.user?.id;

    if (!driverId) throw ApiError.unauthorized();

    const order = await DeliveryService.verifyDelivery(driverId, orderId, otp);

    // Broadcast via socket is handled if needed or client poll
    // In original controller: io.emit('orderUpdate', order);
    // and io.emit('driver:delivery-completed', { orderId, driverId });
    // We should ideally use the centralized broadcast helper or service
    const { broadcast } = require('../services/websocketService');
    broadcast({ type: 'orderUpdated', payload: order, branchId: order.branchId.toString() });

    return ApiResponse.success(res, order, 'Order delivered successfully');
});

export const updateDriverStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driverId = req.user?.id;
    const { available } = req.body;

    if (!driverId) throw ApiError.unauthorized();

    const isAvailable = await DeliveryService.toggleAvailability(driverId, available);

    // Return full driver object or just status? Original returned driver.
    // Let's return status for simplicity or fetch driver.
    const driver = await User.findById(driverId).select('-password');
    return ApiResponse.success(res, driver, 'Status updated');
});

export const getDriverEarnings = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driverId = req.user?.id;
    const driver = await User.findById(driverId);
    if (!driver) throw ApiError.notFound('Driver');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedOrders = await Order.find({
        driverId,
        status: { $in: ['delivered', 'completed'] },
        updatedAt: { $gte: today }
    });

    const todayEarnings = completedOrders.reduce((acc, order) => acc + (order.deliveryFee || 50), 0);

    return ApiResponse.success(res, {
        totalEarnings: driver.driverDetails?.earnings || 0,
        todayEarnings,
        completedDeliveries: completedOrders.length
    });
});

import { Request, Response } from 'express';
import DeliveryService from '../services/deliveryService';
import { AuthRequest } from '../middleware/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import Order from '../models/Order';
import User from '../models/User';
import { ApiError } from '../utils/ApiError';
import { broadcast } from '../services/websocketService';

export const assignDriver = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { orderId, driverId } = req.body;

    // Check driver validity
    const driver = await User.findById(driverId);
    if (!driver || driver.role !== 'driver') throw ApiError.badRequest('Invalid driver');
    if (!driver.driverDetails?.isAvailable) throw ApiError.conflict('Driver is busy');

    const order = await Order.findByIdAndUpdate(orderId, {
        driverId,
        status: 'ready',
        'deliveryDetails.assignedAt': new Date(),
        'deliveryDetails.otp': DeliveryService.generateOTP()
    }, { new: true });

    if (!order) throw ApiError.notFound('Order');

    await User.findByIdAndUpdate(driverId, { 'driverDetails.isAvailable': false });

    // Notify driver (mock)
    // socket.to(driverId).emit('newJob', order);

    return ApiResponse.success(res, order, 'Driver assigned successfully');
});

export const getAvailableJobs = asyncHandler(async (req: AuthRequest, res: Response) => {
    const jobs = await Order.find({
        type: 'delivery',
        status: 'ready',
        driverId: { $exists: false }
    }).populate('branchId', 'name address');

    return ApiResponse.success(res, jobs);
});

export const getCurrentJob = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driverId = req.user?.id;
    const job = await Order.findOne({
        driverId,
        status: { $in: ['out_for_delivery', 'ready', 'picked_up'] } // Added picked_up as active state
    }).populate('branchId', 'name address');

    return ApiResponse.success(res, job);
});

export const acceptJob = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { orderId } = req.params;
    const driverId = req.user?.id;

    if (!driverId) throw ApiError.unauthorized();

    const order = await DeliveryService.acceptJob(driverId, orderId);
    return ApiResponse.success(res, order, 'Job accepted');
});

export const toggleAvailability = asyncHandler(async (req: AuthRequest, res: Response) => {
    const driverId = req.user?.id;
    const { isAvailable } = req.body;

    if (!driverId) throw ApiError.unauthorized();

    const status = await DeliveryService.toggleAvailability(driverId, isAvailable);
    return ApiResponse.success(res, { isAvailable: status });
});

export const verifyDeliveryOtp = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { orderId } = req.params;
    const { otp } = req.body;
    const driverId = req.user?.id;

    if (!driverId) throw ApiError.unauthorized();

    const order = await DeliveryService.verifyDelivery(driverId, orderId, otp);

    broadcast({ type: 'orderUpdated', payload: order, branchId: order.branchId.toString() });

    return ApiResponse.success(res, order, 'Delivery verified');
});

export const updateDriverLocation = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { latitude, longitude } = req.body;
    const driverId = req.user?.id;

    if (!driverId) throw ApiError.unauthorized();

    await DeliveryService.updateLocation(driverId, latitude, longitude);
    return ApiResponse.success(res, null, 'Location updated');
});

export const rejectOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { orderId } = req.params;
    const driverId = req.user?.id;

    if (!driverId) throw ApiError.unauthorized();

    await DeliveryService.rejectJob(driverId, orderId);
    return ApiResponse.success(res, null, 'Order rejected');
});

export const getDeliveryStatus = asyncHandler(async (req: Request, res: Response) => {
    const { orderId } = req.params;
    const order = await Order.findById(orderId).populate('driverId', 'name phone driverDetails');

    if (!order) throw ApiError.notFound('Order');

    let etaText = 'Calculating...';
    if (order.estimatedCompletionTime) {
        const now = new Date();
        const diffMs = new Date(order.estimatedCompletionTime).getTime() - now.getTime();
        const diffMins = Math.ceil(diffMs / 60000);

        if (['delivered', 'completed', 'cancelled'].includes(order.status)) {
            etaText = '';
        } else if (diffMins <= 0) {
            etaText = 'Arriving soon';
        } else {
            etaText = `${diffMins} mins`;
        }
    }

    return ApiResponse.success(res, {
        status: order.status,
        type: order.type,
        driver: order.driverId,
        otp: (order as any).deliveryDetails?.otp,
        estimatedTime: etaText
    });
});

// Re-export autoAssignDriver if needed by other controllers directly
export const autoAssignDriver = DeliveryService.autoAssignDriver;

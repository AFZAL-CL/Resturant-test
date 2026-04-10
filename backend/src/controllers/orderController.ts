import { Request, Response } from 'express';
import OrderService from '../services/orderService';
import DeliveryService from '../services/deliveryService';
import { broadcast } from '../services/websocketService';
import { AuthRequest } from '../middleware/authMiddleware';
import ApiResponse from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import Order from '../models/Order';
import User from '../models/User';
import Table from '../models/Table'; // Needed for direct updates in some endpoints
import { ApiError } from '../utils/ApiError';

export const createOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { branchId, customerId, tableId, type, items, couponCode, loyaltyPointsToRedeem, paymentMethod, deliveryAddress, specialInstructions, guestInfo, tableNumber } = req.body;

    // Handle tableId vs tableNumber mapping logic
    let finalTableId = tableId;
    let finalTableNumber = tableNumber;

    if (tableId && !tableId.match(/^[0-9a-fA-F]{24}$/)) {
        finalTableNumber = tableId.toString();
        finalTableId = undefined;
    }

    const userId = customerId || req.user?.id;

    // Validation for Delivery Radius
    if (type === 'delivery' && deliveryAddress?.location) {
        const { location } = deliveryAddress;
        if (location?.coordinates) {
            const { isValid, fee, distance } = await DeliveryService.validateDeliveryRadius(
                branchId,
                location.coordinates
            );
            if (!isValid) {
                throw ApiError.badRequest(`Delivery location is out of range (${distance}km).`);
            }
            // Logic note: Delivery fee is currently hardcoded or passed. 
            // Ideally, we should pass the calculated fee to createOrder, but createOrder calls calculateOrderPricing which takes a fee.
            // For now, we rely on standard fee or what OrderService uses.
        }
    }

    const newOrder = await OrderService.createOrder({
        branchId,
        customerId: userId,
        tableId: finalTableId,
        tableNumber: finalTableNumber,
        type,
        items,
        couponCode,
        loyaltyPointsToRedeem,
        paymentMethod,
        deliveryAddress,
        specialInstructions,
        guestInfo,
        userAgent: req.headers['user-agent'],
        ip: req.ip
    });

    // Broadcast
    broadcast({ type: 'newOrder', payload: newOrder, branchId: branchId.toString() });

    // Notification (if user)
    if (userId) {
        const { sendNotification } = require('./notificationController');
        sendNotification(userId.toString(), {
            title: 'Order Placed',
            body: `Your order #${newOrder._id} has been placed successfully.`,
            data: { orderId: newOrder._id }
        });
    }

    return ApiResponse.created(res, newOrder, 'Order placed successfully');
});

export const getOrders = asyncHandler(async (req: Request, res: Response) => {
    const { branchId, status, type, page = 1, limit = 20 } = req.query;
    const query: any = {};

    if (branchId) query.branchId = branchId;
    if (status) query.status = status;
    if (type) query.type = type;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
        Order.find(query)
            .populate('customerId', 'name phone')
            .populate('tableId', 'number')
            .populate('driverId', 'name phone')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum),
        Order.countDocuments(query)
    ]);

    return ApiResponse.paginated(res, orders, total, pageNum, limitNum);
});

export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
    const order = await Order.findById(req.params.id)
        .populate('customerId', 'name phone')
        .populate('tableId', 'number')
        .populate('driverId', 'name phone driverDetails')
        .populate('items.menuItemId');

    if (!order) {
        throw ApiError.notFound('Order');
    }
    return ApiResponse.success(res, order);
});

export const updateOrderStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { status, proofImage } = req.body;

    const order = await Order.findById(id);
    if (!order) {
        throw ApiError.notFound('Order');
    }

    // Validate transition
    OrderService.validateStatusTransition(order.status, status);

    // Handle Logic based on status
    if (status === 'picked_up' && proofImage) {
        if (!order.deliveryDetails) order.deliveryDetails = {} as any;
        if (order.deliveryDetails) {
            order.deliveryDetails.pickedUpAt = new Date();
            // proofImage handling if needed
        }
    }

    if (order.type === 'delivery') {
        if ((status === 'ready' || status === 'out_for_delivery') && !order.driverId) {
            const assignedDriver = await DeliveryService.autoAssignDriver(order._id.toString(), order.branchId.toString());
            if (!assignedDriver && status === 'out_for_delivery') {
                throw ApiError.conflict('No drivers available. Cannot move to Out for Delivery.');
            }
        }

        if ((status === 'completed' || status === 'delivered') && order.driverId) {
            await User.findByIdAndUpdate(order.driverId, { 'driverDetails.isAvailable': true });
        }
    }

    if (order.type === 'dine-in' && status === 'completed' && order.tableId) {
        const activeOrders = await Order.exists({
            tableId: order.tableId,
            status: { $nin: ['completed', 'cancelled'] },
            _id: { $ne: order._id }
        });

        if (!activeOrders) {
            await Table.findByIdAndUpdate(order.tableId, { status: 'available', currentReservationId: null });
        }
    }

    order.status = status;
    if (status === 'delivered') {
        order.paymentStatus = 'paid'; // Cash on delivery case
        if (order.deliveryDetails) order.deliveryDetails.deliveredAt = new Date();
    }

    await order.save();

    const updatedOrder = await Order.findById(id).populate('driverId', 'name phone driverDetails');
    broadcast({ type: 'orderUpdated', payload: updatedOrder, branchId: order.branchId.toString() });

    // Notify user
    if (order.customerId) {
        const { sendNotification } = require('./notificationController');
        sendNotification(order.customerId.toString(), {
            title: 'Order Status Update',
            body: `Your order is now ${status.replace('_', ' ')}`,
            data: { orderId: order._id }
        });
    }

    return ApiResponse.success(res, updatedOrder);
});

export const getMyOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const orders = await Order.find({ customerId: userId })
        .populate('items.menuItemId', 'name image')
        .populate('branchId', 'name')
        .sort({ createdAt: -1 });

    return ApiResponse.success(res, orders);
});

export const requestService = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { type } = req.body;

    const order = await Order.findByIdAndUpdate(id, {
        serviceRequested: true,
        serviceType: type
    }, { new: true });

    if (!order) throw ApiError.notFound('Order');

    broadcast({ type: 'serviceRequest', payload: order, branchId: order.branchId.toString() });
    return ApiResponse.success(res, order, 'Service requested');
});

export const assignDriver = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { driverId } = req.body;

    const order = await Order.findById(id);
    if (!order) throw ApiError.notFound('Order');

    const driver = await User.findById(driverId);
    if (!driver || driver.role !== 'driver') throw ApiError.badRequest('Invalid driver');
    if (!driver.driverDetails?.isAvailable && order.driverId?.toString() !== driverId) {
        throw ApiError.conflict('Driver is busy');
    }

    // Free previous driver
    if (order.driverId && order.driverId.toString() !== driverId) {
        await User.findByIdAndUpdate(order.driverId, { 'driverDetails.isAvailable': true });
    }

    order.driverId = driverId;
    if (['pending', 'confirmed', 'preparing'].includes(order.status)) {
        order.status = 'ready';
    }

    if (!order.deliveryDetails) order.deliveryDetails = {} as any;
    if (order.deliveryDetails) {
        order.deliveryDetails.assignedAt = new Date();
        order.deliveryDetails.otp = DeliveryService.generateOTP();
    }

    await order.save();
    await User.findByIdAndUpdate(driverId, { 'driverDetails.isAvailable': false });

    broadcast({ type: 'orderUpdated', payload: order, branchId: order.branchId.toString() });
    return ApiResponse.success(res, order, 'Driver assigned successfully');
});

export const deleteOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) throw ApiError.notFound('Order');

    // Soft delete if preferred, but existing code was hard delete. 
    // Requirement says "soft delete" in task list. Let's use soft delete.
    order.isDeleted = true;
    await order.save();

    // Free resources
    if (order.driverId) {
        await User.findByIdAndUpdate(order.driverId, { 'driverDetails.isAvailable': true });
    }
    if (order.tableId) {
        const activeOrders = await Order.exists({
            tableId: order.tableId,
            status: { $nin: ['completed', 'cancelled'] },
            _id: { $ne: order._id }
        });
        if (!activeOrders) {
            await Table.findByIdAndUpdate(order.tableId, { status: 'available', currentReservationId: null });
        }
    }

    broadcast({ type: 'orderDeleted', payload: { orderId: id }, branchId: order.branchId.toString() });
    return ApiResponse.success(res, null, 'Order deleted successfully');
});

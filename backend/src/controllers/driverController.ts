import { Request, Response } from 'express';
import Order from '../models/Order';
import User from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';
import { io } from '../index';

export const getDriverOrders = async (req: AuthRequest, res: Response) => {
    try {
        const driverId = req.user?.id;
        // Fetch orders assigned to this driver that are ready or out for delivery
        // Also include completed orders for history if needed, but for "Home" usually active ones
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

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching driver orders', error });
    }
};

export const verifyDriverOtp = async (req: AuthRequest, res: Response) => {
    try {
        const { orderId } = req.params;
        const { otp } = req.body;
        const driverId = req.user?.id;

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.driverId?.toString() !== driverId) {
            return res.status(403).json({ message: 'Unauthorized: Order not assigned to you' });
        }

        if (order.status !== 'out_for_delivery') {
            return res.status(400).json({ message: 'Order is not out for delivery' });
        }

        if (order.deliveryDetails?.otp !== otp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        // OTP Verified - Complete Delivery
        order.status = 'delivered';
        if (order.deliveryDetails) {
            (order.deliveryDetails as any).otpVerified = true;
            order.deliveryDetails.deliveredAt = new Date();
        }
        await order.save();

        // Update Driver Earnings (Mock calculation: flat fee + 5% of total)
        const deliveryFee = order.deliveryFee || 50; // Default 50 if not set
        await User.findByIdAndUpdate(driverId, {
            $inc: { 'driverDetails.earnings': deliveryFee },
            $set: { 'driverDetails.isAvailable': true }
        });

        // Broadcast Update
        io.emit('orderUpdate', order);

        // Notify Admin specifically if needed, but general orderUpdate covers it
        io.emit('driver:delivery-completed', { orderId, driverId });

        res.json({ message: 'Order delivered successfully', order });
    } catch (error) {
        res.status(500).json({ message: 'Error verifying OTP', error });
    }
};

export const updateDriverStatus = async (req: AuthRequest, res: Response) => {
    try {
        const driverId = req.user?.id;
        const { available } = req.body;

        const driver = await User.findByIdAndUpdate(
            driverId,
            { 'driverDetails.isAvailable': available },
            { new: true }
        );

        res.json(driver);
    } catch (error) {
        res.status(500).json({ message: 'Error updating status', error });
    }
};

export const getDriverEarnings = async (req: AuthRequest, res: Response) => {
    try {
        const driverId = req.user?.id;
        const driver = await User.findById(driverId);

        // Calculate daily/weekly earnings from Orders if we want detailed stats
        // For now, return the cumulative earnings stored in User model

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const completedOrders = await Order.find({
            driverId,
            status: { $in: ['delivered', 'completed'] },
            updatedAt: { $gte: today }
        });

        const todayEarnings = completedOrders.reduce((acc, order) => acc + (order.deliveryFee || 50), 0);

        res.json({
            totalEarnings: driver?.driverDetails?.earnings || 0,
            todayEarnings,
            completedDeliveries: completedOrders.length
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching earnings', error });
    }
};

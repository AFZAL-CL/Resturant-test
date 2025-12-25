import { Request, Response } from 'express';
import Order from '../models/Order';
import User from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';

// --- Helper: Auto-assign available driver ---
// --- Helper: Auto-assign available driver ---
async function autoAssignDriver(orderId: string) {
    try {
        const order = await Order.findById(orderId);
        if (!order) return null;

        // Find an available driver (role=driver, isAvailable=true, not currently assigned)
        // Exclude drivers who have already rejected this order
        const query: any = {
            role: 'driver',
            'driverDetails.isAvailable': true
        };

        if (order.rejectedDriverIds && order.rejectedDriverIds.length > 0) {
            query._id = { $nin: order.rejectedDriverIds };
        }

        const availableDriver = await User.findOne(query);

        if (availableDriver) {
            await Order.findByIdAndUpdate(orderId, {
                driverId: availableDriver._id,
                status: 'ready', // Driver needs to pick it up first
                'deliveryDetails.assignedAt': new Date(),
                'deliveryDetails.otp': Math.floor(1000 + Math.random() * 9000).toString()
            });

            // Mark driver as busy
            await User.findByIdAndUpdate(availableDriver._id, {
                'driverDetails.isAvailable': false
            });

            console.log(`Auto-assigned driver ${availableDriver.name} to order ${orderId}`);
            return availableDriver;
        }
        return null;
    } catch (error) {
        console.error('Error in auto-assignment:', error);
        return null;
    }
}

// --- Admin/Manager Actions ---

export const assignDriver = async (req: AuthRequest, res: Response) => {
    try {
        const { orderId, driverId } = req.body;

        // Check if driver exists and is a driver
        const driver = await User.findById(driverId);
        if (!driver || driver.role !== 'driver') {
            return res.status(400).json({ message: 'Invalid driver.' });
        }

        // Check if driver is available
        if (!driver.driverDetails?.isAvailable) {
            return res.status(409).json({ message: 'Driver is currently busy with another order.' });
        }

        const order = await Order.findByIdAndUpdate(orderId, {
            driverId,
            status: 'ready', // Driver needs to pick it up first
            'deliveryDetails.assignedAt': new Date()
        }, { new: true });

        if (!order) {
            return res.status(404).json({ message: 'Order not found.' });
        }

        // Mark driver as busy
        await User.findByIdAndUpdate(driverId, {
            'driverDetails.isAvailable': false
        });

        // TODO: Notify driver via Socket.io/FCM

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Error assigning driver', error });
    }
};

// --- Driver Actions ---

export const getAvailableJobs = async (req: AuthRequest, res: Response) => {
    try {
        // Fetch orders that are 'ready' and type 'delivery' and have no driver assigned
        const jobs = await Order.find({
            type: 'delivery',
            status: 'ready',
            driverId: { $exists: false }
        }).populate('branchId', 'name address');

        res.json(jobs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching jobs', error });
    }
};

export const getCurrentJob = async (req: AuthRequest, res: Response) => {
    try {
        const driverId = req.user?.id;
        const job = await Order.findOne({
            driverId,
            status: { $in: ['out_for_delivery', 'ready'] }
        }).populate('branchId', 'name address');

        res.json(job);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching current job', error });
    }
};

export const acceptJob = async (req: AuthRequest, res: Response) => {
    try {
        const { orderId } = req.params;
        const driverId = req.user?.id;

        // Check if driver is already busy
        const driver = await User.findById(driverId);
        if (!driver || !driver.driverDetails?.isAvailable) {
            return res.status(409).json({ message: 'You already have an active order.' });
        }

        const order = await Order.findOneAndUpdate({
            _id: orderId,
            driverId: { $exists: false },
            status: 'ready'
        }, {
            driverId,
            status: 'ready', // Driver needs to pick it up first
            'deliveryDetails.assignedAt': new Date(),
            'deliveryDetails.otp': Math.floor(1000 + Math.random() * 9000).toString()
        }, { new: true });

        if (!order) {
            return res.status(400).json({ message: 'Job no longer available' });
        }

        // Mark driver as busy
        await User.findByIdAndUpdate(driverId, {
            'driverDetails.isAvailable': false
        });

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Error accepting job', error });
    }
};

export const toggleAvailability = async (req: AuthRequest, res: Response) => {
    try {
        const driverId = req.user?.id;
        const { isAvailable } = req.body;

        const driver = await User.findByIdAndUpdate(driverId, {
            'driverDetails.isAvailable': isAvailable
        }, { new: true });

        if (!driver) {
            return res.status(404).json({ message: 'Driver not found' });
        }

        res.json({ isAvailable: driver.driverDetails?.isAvailable });
    } catch (error) {
        res.status(500).json({ message: 'Error toggling availability', error });
    }
};

export const verifyDeliveryOtp = async (req: AuthRequest, res: Response) => {
    try {
        const { orderId } = req.params;
        const { otp } = req.body;
        const driverId = req.user?.id;

        const order = await Order.findOne({ _id: orderId, driverId });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.deliveryDetails?.otp !== otp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        order.status = 'delivered';
        order.paymentStatus = 'paid';
        if (order.deliveryDetails) {
            order.deliveryDetails.deliveredAt = new Date();
        }
        await order.save();

        // Update driver earnings and mark as available again
        await User.findByIdAndUpdate(driverId, {
            $inc: { 'driverDetails.earnings': order.deliveryFee || 50 },
            'driverDetails.isAvailable': true
        });

        res.json({ message: 'Delivery verified successfully', order });
    } catch (error) {
        res.status(500).json({ message: 'Error verifying OTP', error });
    }
};

export const updateDriverLocation = async (req: AuthRequest, res: Response) => {
    try {
        const { latitude, longitude } = req.body;
        const driverId = req.user?.id;

        await User.findByIdAndUpdate(driverId, {
            'driverDetails.currentLocation': { lat: latitude, lng: longitude }
        });

        res.json({ message: 'Location updated' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating location', error });
    }
};

export const rejectOrder = async (req: AuthRequest, res: Response) => {
    try {
        const { orderId } = req.params;
        const driverId = req.user?.id;

        const order = await Order.findOne({ _id: orderId, driverId });
        if (!order) {
            return res.status(404).json({ message: 'Order not found or not assigned to you' });
        }

        // Add driver to rejected list
        await Order.findByIdAndUpdate(orderId, {
            $push: { rejectedDriverIds: driverId },
            $unset: { driverId: 1 },
            status: 'ready', // Reset status to ready so it can be picked up again
            'deliveryDetails.assignedAt': null,
            'deliveryDetails.otp': null
        });

        // Mark driver as available
        await User.findByIdAndUpdate(driverId, {
            'driverDetails.isAvailable': true
        });

        // Trigger auto-assign to find next driver
        // We don't await this because we want to return response quickly? 
        // Actually we should await to see if another driver was found, but it's async background task mostly.
        // But for debugging let's await.
        const newDriver = await autoAssignDriver(orderId);

        res.json({ message: 'Order rejected', newDriverAssigned: !!newDriver });
    } catch (error) {
        res.status(500).json({ message: 'Error rejecting order', error });
    }
};

export const getDeliveryStatus = async (req: Request, res: Response) => {
    try {
        const { orderId } = req.params;
        const order = await Order.findById(orderId).populate('driverId', 'name phone driverDetails');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        let etaText = 'Calculating...';
        if (order.estimatedCompletionTime) {
            const now = new Date();
            const diffMs = new Date(order.estimatedCompletionTime).getTime() - now.getTime();
            const diffMins = Math.ceil(diffMs / 60000);

            if (order.status === 'delivered' || order.status === 'completed' || order.status === 'cancelled') {
                etaText = '';
            } else if (diffMins <= 0) {
                etaText = 'Arriving soon';
            } else {
                etaText = `${diffMins} mins`;
            }
        }

        res.json({
            status: order.status,
            type: order.type,
            tableId: order.tableId,
            serviceRequested: (order as any).serviceRequested,
            driver: order.driverId,
            otp: order.deliveryDetails?.otp,
            estimatedTime: etaText
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching delivery status', error });
    }
};

// Export auto-assign for use in order creation
export { autoAssignDriver };

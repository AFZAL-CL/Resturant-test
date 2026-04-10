import crypto from 'crypto';
import User, { IUser } from '../models/User';
import Order from '../models/Order';
import Branch from '../models/Branch';
import { ApiError } from '../utils/ApiError';
import logger from '../utils/logger';

// ============================================================
// Delivery Service — Driver assignment, OTP, fees
// ============================================================

export class DeliveryService {

    // Generate 4-digit OTP
    static generateOTP(): string {
        return crypto.randomInt(1000, 9999).toString();
    }

    // Verify OTP
    static verifyOTP(storedOtp: string, providedOtp: string): boolean {
        return storedOtp === providedOtp;
    }

    // Calculate distance between two points (Haversine formula)
    static calculateDistance(
        lat1: number, lon1: number,
        lat2: number, lon2: number
    ): number {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // Distance in km
    }

    // Validate delivery radius
    static async validateDeliveryRadius(
        branchId: string,
        deliveryCoordinates: [number, number]
    ): Promise<{ isValid: boolean; fee: number; distance: number }> {
        const branch = await Branch.findById(branchId);
        if (!branch || !branch.location?.coordinates) {
            throw ApiError.notFound('Branch');
        }

        const [branchLon, branchLat] = branch.location.coordinates;
        const [deliveryLon, deliveryLat] = deliveryCoordinates;

        const distance = DeliveryService.calculateDistance(
            branchLat, branchLon,
            deliveryLat, deliveryLon
        );

        // Find matching delivery zone
        let fee = 0;
        let isValid = false;

        if (branch.deliveryZones && branch.deliveryZones.length > 0) {
            // Sort zones by radius (ascending) and find the first matching zone
            const sortedZones = [...branch.deliveryZones].sort((a, b) => a.radius - b.radius);
            for (const zone of sortedZones) {
                if (distance <= zone.radius) {
                    fee = zone.fee;
                    isValid = true;
                    break;
                }
            }
        } else {
            // Default: 10km radius, base fee ₹30 + ₹10/km
            if (distance <= 10) {
                fee = 30 + Math.ceil(distance) * 10;
                isValid = true;
            }
        }

        return { isValid, fee, distance: Math.round(distance * 100) / 100 };
    }

    // Auto-assign nearest available driver
    static async autoAssignDriver(
        orderId: string,
        branchId: string,
        excludeDriverIds: string[] = []
    ): Promise<IUser | null> {
        const branch = await Branch.findById(branchId);
        if (!branch || !branch.location?.coordinates) {
            return null;
        }

        const [branchLon, branchLat] = branch.location.coordinates;

        // Find available drivers not in the exclusion list
        const query: any = {
            role: 'driver',
            'driverDetails.isAvailable': true,
            isDeleted: { $ne: true },
        };
        if (excludeDriverIds.length > 0) {
            query._id = { $nin: excludeDriverIds };
        }

        const availableDrivers = await User.find(query);

        if (availableDrivers.length === 0) {
            return null;
        }

        // Find closest driver
        let closestDriver: IUser | null = null;
        let minDistance = Infinity;

        for (const driver of availableDrivers) {
            if (driver.driverDetails?.currentLocation) {
                const dist = DeliveryService.calculateDistance(
                    branchLat, branchLon,
                    driver.driverDetails.currentLocation.lat,
                    driver.driverDetails.currentLocation.lng
                );
                if (dist < minDistance) {
                    minDistance = dist;
                    closestDriver = driver;
                }
            }
        }

        // If no driver has location, pick first available
        if (!closestDriver && availableDrivers.length > 0) {
            closestDriver = availableDrivers[0];
        }

        if (closestDriver) {
            // Mark driver as busy
            await User.findByIdAndUpdate(closestDriver._id, {
                'driverDetails.isAvailable': false,
            });

            // Generate OTP and assign to order
            const otp = DeliveryService.generateOTP();
            await Order.findByIdAndUpdate(orderId, {
                driverId: closestDriver._id,
                deliveryDetails: {
                    otp,
                    assignedAt: new Date(),
                },
            });

            logger.info('Driver auto-assigned', {
                orderId,
                driverId: closestDriver._id,
                distance: Math.round(minDistance * 100) / 100,
            });
        }

        return closestDriver;
    }

    // Calculate ETA based on distance
    static calculateETA(distanceKm: number): number {
        // Assume average speed of 20 km/h in city + 5 min buffer
        return Math.ceil((distanceKm / 20) * 60) + 5;
    }

    // Toggle driver availability
    static async toggleAvailability(driverId: string, isAvailable: boolean): Promise<boolean> {
        const driver = await User.findByIdAndUpdate(driverId, {
            'driverDetails.isAvailable': isAvailable
        }, { new: true });

        if (!driver) throw ApiError.notFound('Driver');
        return !!driver.driverDetails?.isAvailable;
    }

    // Accept a job
    static async acceptJob(driverId: string, orderId: string): Promise<any> {
        const driver = await User.findById(driverId);
        if (!driver || !driver.driverDetails?.isAvailable) {
            throw ApiError.conflict('You already have an active order or are unavailable.');
        }

        const order = await Order.findOneAndUpdate({
            _id: orderId,
            driverId: { $exists: false },
            status: { $in: ['ready', 'preparing'] } // Can accept even if preparing? Usually 'ready'.
        }, {
            driverId,
            status: 'ready',
            'deliveryDetails.assignedAt': new Date(),
            'deliveryDetails.otp': DeliveryService.generateOTP()
        }, { new: true });

        if (!order) throw ApiError.conflict('Job no longer available');

        await User.findByIdAndUpdate(driverId, { 'driverDetails.isAvailable': false });

        return order;
    }

    // Reject a job
    static async rejectJob(driverId: string, orderId: string): Promise<boolean> {
        const order = await Order.findOne({ _id: orderId, driverId });
        if (!order) throw ApiError.notFound('Order not assigned to this driver');

        await Order.findByIdAndUpdate(orderId, {
            $push: { rejectedDriverIds: driverId },
            $unset: { driverId: 1 },
            status: 'ready',
            'deliveryDetails.assignedAt': null,
            'deliveryDetails.otp': null
        });

        await User.findByIdAndUpdate(driverId, { 'driverDetails.isAvailable': true });

        // Trigger auto-assignment for next driver
        // We do this async without awaiting to not block response
        const rejectedIds = (order.rejectedDriverIds || []).map(id => id.toString());
        DeliveryService.autoAssignDriver(orderId, order.branchId.toString(), [...rejectedIds, driverId]);

        return true;
    }

    // Verify delivery with OTP
    static async verifyDelivery(driverId: string, orderId: string, otp: string): Promise<any> {
        const order = await Order.findOne({ _id: orderId, driverId });
        if (!order) throw ApiError.notFound('Order');

        if (order.deliveryDetails?.otp !== otp) {
            throw ApiError.badRequest('Invalid OTP');
        }

        order.status = 'delivered';
        order.paymentStatus = 'paid';
        if (order.deliveryDetails) order.deliveryDetails.deliveredAt = new Date();
        await order.save();

        const deliveryFee = order.deliveryFee || 50;
        await User.findByIdAndUpdate(driverId, {
            $inc: { 'driverDetails.earnings': deliveryFee },
            $set: { 'driverDetails.isAvailable': true }
        });

        return order;
    }

    // Update driver location
    static async updateLocation(driverId: string, lat: number, lng: number): Promise<void> {
        await User.findByIdAndUpdate(driverId, {
            'driverDetails.currentLocation': { lat, lng }
        });
    }
}

export default DeliveryService;

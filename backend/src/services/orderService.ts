import MenuItem from '../models/Menu';
import Order, { IOrder } from '../models/Order';
import User from '../models/User';
import Coupon from '../models/Coupon';
import config from '../config';
import { ApiError } from '../utils/ApiError';
import { ALLOWED_ORDER_TRANSITIONS } from '../types/enums';
import logger from '../utils/logger';

// ============================================================
// Order Service — Business logic for order management
// ============================================================

export class OrderService {

    // Server-side price calculation from menu items
    static async calculateOrderPricing(
        items: { menuItemId: string; quantity: number; modifiers?: { groupName: string; optionName: string }[] }[],
        couponCode?: string,
        loyaltyPointsToRedeem?: number,
        customerId?: string,
        deliveryFee: number = 0,
        tip: number = 0,
    ): Promise<{
        calculatedItems: any[];
        subtotal: number;
        tax: number;
        deliveryFee: number;
        discount: number;
        couponDiscount: number;
        loyaltyDiscount: number;
        tip: number;
        total: number;
        couponId?: string;
    }> {
        let subtotal = 0;
        const calculatedItems: any[] = [];

        for (const item of items) {
            const menuItem = await MenuItem.findById(item.menuItemId);
            if (!menuItem) {
                throw ApiError.badRequest(`Menu item not found: ${item.menuItemId}`);
            }
            if (!menuItem.isAvailable) {
                throw ApiError.badRequest(`Item "${menuItem.name}" is currently unavailable`);
            }
            // Check stock
            if (menuItem.stock !== undefined && menuItem.stock !== null && menuItem.stock >= 0 && menuItem.stock < item.quantity) {
                throw ApiError.badRequest(`Insufficient stock for "${menuItem.name}" (available: ${menuItem.stock})`);
            }

            let itemPrice = menuItem.price;
            const resolvedModifiers: { groupName: string; optionName: string; price: number }[] = [];

            // Resolve modifier prices from the menu item definition
            if (item.modifiers && item.modifiers.length > 0) {
                for (const mod of item.modifiers) {
                    const group = menuItem.modifierGroups.find((g) => g.name === mod.groupName);
                    if (group) {
                        const option = group.options.find((o) => o.name === mod.optionName);
                        if (option) {
                            itemPrice += option.price;
                            resolvedModifiers.push({
                                groupName: mod.groupName,
                                optionName: mod.optionName,
                                price: option.price,
                            });
                        }
                    }
                }
            }

            const totalPrice = itemPrice * item.quantity;
            subtotal += totalPrice;

            calculatedItems.push({
                menuItemId: item.menuItemId,
                name: menuItem.name,
                quantity: item.quantity,
                price: menuItem.price,
                modifiers: resolvedModifiers,
                totalPrice,
                status: 'pending',
            });
        }

        // Apply coupon discount
        let couponDiscount = 0;
        let couponId: string | undefined;

        if (couponCode) {
            const coupon = await Coupon.findOne({
                code: couponCode.toUpperCase(),
                isActive: true,
                validFrom: { $lte: new Date() },
                validUntil: { $gte: new Date() },
            });

            if (coupon) {
                // Check usage limits
                if (coupon.maxUses !== -1 && coupon.usedCount >= coupon.maxUses) {
                    throw ApiError.badRequest('Coupon usage limit reached');
                }

                if (customerId) {
                    const userUsage = coupon.usedByUsers.filter(
                        (u) => u.userId.toString() === customerId
                    ).length;
                    if (userUsage >= coupon.perUserLimit) {
                        throw ApiError.badRequest('You have already used this coupon the maximum number of times');
                    }

                    // First order check
                    if (coupon.firstOrderOnly) {
                        const orderCount = await Order.countDocuments({ customerId, isDeleted: { $ne: true } });
                        if (orderCount > 0) {
                            throw ApiError.badRequest('This coupon is only valid for first orders');
                        }
                    }
                }

                // Minimum order check
                if (subtotal < coupon.minOrderValue) {
                    throw ApiError.badRequest(`Minimum order value of ₹${coupon.minOrderValue} required for this coupon`);
                }

                if (coupon.discountType === 'flat') {
                    couponDiscount = Math.min(coupon.amount, subtotal);
                } else {
                    couponDiscount = Math.min((subtotal * coupon.amount) / 100, subtotal);
                }

                couponId = coupon._id.toString();
            } else {
                throw ApiError.badRequest('Invalid or expired coupon code');
            }
        }

        // Apply loyalty points discount
        let loyaltyDiscount = 0;
        if (loyaltyPointsToRedeem && loyaltyPointsToRedeem > 0 && customerId) {
            const customer = await User.findById(customerId);
            if (customer && customer.loyaltyPoints >= loyaltyPointsToRedeem) {
                loyaltyDiscount = (loyaltyPointsToRedeem * config.loyaltyPointsValue) / 100; // Convert paise to rupees
                loyaltyDiscount = Math.min(loyaltyDiscount, subtotal - couponDiscount); // Can't exceed remaining amount
            } else {
                throw ApiError.badRequest('Insufficient loyalty points');
            }
        }

        const discount = couponDiscount + loyaltyDiscount;
        const taxableAmount = subtotal - discount;
        const tax = Math.round(taxableAmount * 0.05 * 100) / 100; // 5% GST
        const total = Math.round((taxableAmount + tax + deliveryFee + tip) * 100) / 100;

        return {
            calculatedItems,
            subtotal,
            tax,
            deliveryFee,
            discount,
            couponDiscount,
            loyaltyDiscount,
            tip,
            total,
            couponId,
        };
    }

    // Validate status transition
    static validateStatusTransition(currentStatus: string, newStatus: string): void {
        const allowed = ALLOWED_ORDER_TRANSITIONS[currentStatus];
        if (!allowed || !allowed.includes(newStatus)) {
            throw ApiError.badRequest(
                `Cannot transition from "${currentStatus}" to "${newStatus}". Allowed: ${allowed?.join(', ') || 'none'}`
            );
        }
    }

    // Calculate estimated completion time
    static calculateEstimatedCompletion(items: { menuItemId: string; quantity: number }[], prepTimes: Map<string, number>): Date {
        let maxPrepTime = 0;
        for (const item of items) {
            const prepTime = prepTimes.get(item.menuItemId) || 15;
            maxPrepTime = Math.max(maxPrepTime, prepTime);
        }
        return new Date(Date.now() + maxPrepTime * 60 * 1000);
    }

    // Decrement stock for ordered items
    static async decrementStock(items: { menuItemId: any; quantity: number }[]): Promise<void> {
        for (const item of items) {
            await MenuItem.updateOne(
                { _id: item.menuItemId, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity, orderCount: item.quantity } }
            );
        }
    }

    // Restore stock on cancellation
    static async restoreStock(items: { menuItemId: any; quantity: number }[]): Promise<void> {
        for (const item of items) {
            await MenuItem.updateOne(
                { _id: item.menuItemId, stock: { $gte: 0 } },
                { $inc: { stock: item.quantity } }
            );
        }
    }

    // Calculate loyalty points earned on order completion
    static calculateLoyaltyPoints(total: number): number {
        return Math.floor((total / 100) * config.loyaltyPointsPerHundred);
    }

    // Create a new order with full validation and business logic
    static async createOrder(orderData: {
        branchId: string;
        customerId?: string;
        tableId?: string;
        tableNumber?: string;
        type: 'dine-in' | 'takeaway' | 'delivery';
        items: any[];
        couponCode?: string;
        loyaltyPointsToRedeem?: number;
        paymentMethod: string;
        deliveryAddress?: any;
        specialInstructions?: string;
        guestInfo?: any;
        userAgent?: string;
        ip?: string;
    }): Promise<IOrder> {
        // 1. Calculate pricing (validates items, stock, coupon, loyalty)
        const pricing = await OrderService.calculateOrderPricing(
            orderData.items,
            orderData.couponCode,
            orderData.loyaltyPointsToRedeem,
            orderData.customerId,
            orderData.type === 'delivery' ? 50 : 0 // Default delivery fee for now, ideally calculated before
        );

        // 2. Validate Branch
        // (Assuming branch existence check happens in pricing or we check here if needed, but Mongoose references checks usually happen on save or explicit check)

        // 3. Handle Delivery specific logic (e.g. radius check should be done before, but we can double check or assume controller did it)

        // 4. Create Order Object
        const newOrder = new Order({
            branchId: orderData.branchId,
            customerId: orderData.customerId,
            tableId: orderData.tableId,
            tableNumber: orderData.tableNumber,
            type: orderData.type,
            items: pricing.calculatedItems,
            subtotal: pricing.subtotal,
            tax: pricing.tax,
            deliveryFee: pricing.deliveryFee,
            discount: pricing.discount,
            couponId: pricing.couponId,
            loyaltyPointsUsed: orderData.loyaltyPointsToRedeem,
            total: pricing.total,
            paymentMethod: orderData.paymentMethod,
            deliveryAddress: orderData.deliveryAddress,
            specialInstructions: orderData.specialInstructions,
            guestInfo: orderData.guestInfo,
            status: 'pending',
            paymentStatus: 'pending',
        });

        // 5. Delivery Details
        if (orderData.type === 'delivery') {
            const { DeliveryService } = require('./deliveryService'); // Lazy load to avoid circular dependency if any
            newOrder.deliveryDetails = {
                otp: DeliveryService.generateOTP(),
                assignedAt: undefined,
                pickedUpAt: undefined,
                deliveredAt: undefined
            } as any;
        }

        // 6. Estimated Time
        // Fetch prep times (could be optimized)
        const itemIds = orderData.items.map(i => i.menuItemId);
        const menuItems = await MenuItem.find({ _id: { $in: itemIds } });
        const prepTimes = new Map(menuItems.map(m => [m._id.toString(), m.prepTime || 15]));

        const estTime = OrderService.calculateEstimatedCompletion(orderData.items, prepTimes);
        // Add delivery time buffer
        if (orderData.type === 'delivery') {
            estTime.setMinutes(estTime.getMinutes() + 20);
        }
        newOrder.estimatedCompletionTime = estTime;

        // 7. Save Order
        await newOrder.save();

        // 8. Post-creation side effects
        // Decrement Stock
        await OrderService.decrementStock(orderData.items);

        // Update Coupon Usage
        if (pricing.couponId) {
            await Coupon.findByIdAndUpdate(pricing.couponId, {
                $inc: { usedCount: 1 },
                $push: {
                    usedByUsers: { userId: orderData.customerId, orderId: newOrder._id }
                }
            });
        }

        // Update Table Status (Dine-in)
        if (orderData.type === 'dine-in' && orderData.tableId) {
            const Table = require('../models/Table').default;
            await Table.findByIdAndUpdate(orderData.tableId, { status: 'occupied' });
        }

        // Deduct Loyalty Points (if redeemed)
        if (orderData.customerId && orderData.loyaltyPointsToRedeem) {
            await User.findByIdAndUpdate(orderData.customerId, {
                $inc: { loyaltyPoints: -orderData.loyaltyPointsToRedeem }
            });
        }

        return newOrder;
    }
}

export default OrderService;

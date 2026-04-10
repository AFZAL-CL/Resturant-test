import { z } from 'zod';
import { objectIdSchema, paginationSchema } from './common.validator';

// ============================================================
// Order Validators
// ============================================================

const orderItemSchema = z.object({
    menuItemId: objectIdSchema,
    name: z.string().optional(),
    quantity: z.number().int().min(1),
    price: z.number().min(0).optional(),
    modifiers: z.array(z.object({
        groupName: z.string(),
        optionName: z.string(),
        price: z.number().min(0).default(0),
    })).optional().default([]),
    totalPrice: z.number().min(0).optional(),
    specialInstructions: z.string().max(500).optional(),
});

export const createOrderSchema = z.object({
    branchId: objectIdSchema,
    customerId: objectIdSchema.optional(),
    tableId: z.string().optional(),
    tableNumber: z.string().optional(),
    type: z.enum(['dine-in', 'takeaway', 'delivery']),
    items: z.array(orderItemSchema).min(1, 'At least one item is required'),
    paymentMethod: z.enum(['cash', 'card', 'upi', 'wallet', 'razorpay']).optional().default('cash'),
    deliveryAddress: z.object({
        street: z.string().min(1),
        city: z.string().min(1),
        zip: z.string().optional(),
        coordinates: z.tuple([z.number(), z.number()]).optional(),
    }).optional(),
    specialInstructions: z.string().max(1000).optional(),
    guestInfo: z.object({
        name: z.string().min(1, 'Guest name is required'),
        phone: z.string().min(10, 'Valid phone number is required'),
    }).optional(),
    couponCode: z.string().optional(),
    tip: z.number().min(0).optional().default(0),
    scheduledFor: z.coerce.date().optional(),
    loyaltyPointsToRedeem: z.number().int().min(0).optional().default(0),
});

export const updateOrderStatusSchema = z.object({
    status: z.enum([
        'pending', 'confirmed', 'preparing', 'ready', 'picked_up',
        'served', 'out_for_delivery', 'delivered', 'completed', 'cancelled', 'bill_requested',
    ]),
    proofImage: z.string().optional(),
});

export const cancelOrderSchema = z.object({
    cancellationReason: z.string().min(1, 'Cancellation reason is required').max(500),
});

export const assignDriverSchema = z.object({
    driverId: objectIdSchema,
});

export const serviceRequestSchema = z.object({
    type: z.enum(['clean_table', 'help', 'bill']),
});

export const modifyOrderSchema = z.object({
    items: z.array(orderItemSchema).min(1).optional(),
    specialInstructions: z.string().max(1000).optional(),
    tip: z.number().min(0).optional(),
});

export const orderQuerySchema = paginationSchema.extend({
    branchId: z.string().optional(),
    status: z.string().optional(),
    type: z.enum(['dine-in', 'takeaway', 'delivery']).optional(),
});

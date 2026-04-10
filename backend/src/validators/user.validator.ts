import { z } from 'zod';
import { objectIdSchema, paginationSchema } from './common.validator';

// ============================================================
// User Validators
// ============================================================

export const updateUserSchema = z.object({
    name: z.string().min(2).max(100).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(10).max(15).optional(),
    role: z.enum(['admin', 'manager', 'staff', 'driver', 'customer']).optional(),
    password: z.string().min(8).optional(),
    branchId: objectIdSchema.optional(),
    driverDetails: z.object({
        vehicleType: z.string().optional(),
        licenseNumber: z.string().optional(),
        isAvailable: z.boolean().optional(),
    }).optional(),
    notificationPreferences: z.object({
        orderUpdates: z.boolean().optional(),
        promotions: z.boolean().optional(),
        reservationReminders: z.boolean().optional(),
    }).optional(),
});

export const userQuerySchema = paginationSchema.extend({
    role: z.enum(['admin', 'manager', 'staff', 'driver', 'customer']).optional(),
});

// Coupon Validators
export const createCouponSchema = z.object({
    code: z.string().min(3).max(30).toUpperCase(),
    discountType: z.enum(['flat', 'percentage']),
    amount: z.number().min(0),
    minOrderValue: z.number().min(0).default(0),
    maxUses: z.number().int().min(-1).default(-1), // -1 = unlimited
    perUserLimit: z.number().int().min(1).default(1),
    validFrom: z.coerce.date(),
    validUntil: z.coerce.date(),
    firstOrderOnly: z.boolean().default(false),
    isActive: z.boolean().default(true),
    applicableCategories: z.array(z.string()).optional().default([]),
    applicableItems: z.array(objectIdSchema).optional().default([]),
}).refine(
    (data) => data.validUntil > data.validFrom,
    { message: 'validUntil must be after validFrom', path: ['validUntil'] }
);

export const validateCouponSchema = z.object({
    code: z.string().min(1, 'Coupon code is required'),
    orderTotal: z.number().min(0),
    items: z.array(z.object({
        menuItemId: objectIdSchema,
        category: z.string().optional(),
    })).optional(),
});

// Review Validators
export const createReviewSchema = z.object({
    orderId: objectIdSchema,
    branchId: objectIdSchema,
    rating: z.number().int().min(1).max(5),
    comment: z.string().max(2000).optional().default(''),
    itemRatings: z.array(z.object({
        menuItemId: objectIdSchema,
        rating: z.number().int().min(1).max(5),
        comment: z.string().max(500).optional(),
    })).optional().default([]),
});

export const moderateReviewSchema = z.object({
    status: z.enum(['approved', 'rejected']),
    adminReply: z.string().max(1000).optional(),
});

// Address Validators
export const createAddressSchema = z.object({
    label: z.enum(['home', 'work', 'other']).default('home'),
    street: z.string().min(1, 'Street is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().optional().default(''),
    zip: z.string().optional().default(''),
    coordinates: z.object({
        type: z.literal('Point').default('Point'),
        coordinates: z.tuple([z.number(), z.number()]),
    }).optional(),
    isDefault: z.boolean().default(false),
});

export const updateAddressSchema = createAddressSchema.partial();

// Category Validators
export const createCategorySchema = z.object({
    name: z.string().min(1, 'Category name is required').max(100),
    description: z.string().max(500).optional().default(''),
    image: z.string().url().optional().or(z.literal('')),
    displayOrder: z.number().int().default(0),
    parentCategoryId: objectIdSchema.optional(),
    isActive: z.boolean().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();

// Analytics Validators
export const analyticsQuerySchema = z.object({
    branchId: z.string().optional(),
    period: z.enum(['today', 'week', 'month', 'custom']).optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
});

// Notification Validators
export const subscribeNotificationSchema = z.object({
    subscription: z.object({
        endpoint: z.string().url(),
        keys: z.object({
            p256dh: z.string(),
            auth: z.string(),
        }),
    }).optional(),
    fcmToken: z.string().optional(),
    type: z.enum(['web-push', 'fcm']).default('web-push'),
    deviceName: z.string().optional(),
});

export const sendNotificationSchema = z.object({
    userId: objectIdSchema.optional(),
    title: z.string().min(1),
    body: z.string().min(1),
    data: z.record(z.any()).optional(),
    broadcast: z.boolean().default(false),
});

// Loyalty Validators
export const redeemPointsSchema = z.object({
    pointsToRedeem: z.number().int().min(1, 'Must redeem at least 1 point'),
});

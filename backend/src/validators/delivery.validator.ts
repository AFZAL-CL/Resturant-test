import { z } from 'zod';
import { objectIdSchema } from './common.validator';

// ============================================================
// Delivery Validators
// ============================================================

export const assignDriverDeliverySchema = z.object({
    orderId: objectIdSchema,
    driverId: objectIdSchema,
});

export const verifyOtpSchema = z.object({
    otp: z.string().length(4, 'OTP must be 4 digits').regex(/^\d{4}$/, 'OTP must be numeric'),
});

export const updateLocationSchema = z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
});

export const toggleAvailabilitySchema = z.object({
    isAvailable: z.boolean(),
});

export const driverStatusSchema = z.object({
    available: z.boolean(),
});

// Aliases for route imports
export const assignDriverSchema = assignDriverDeliverySchema;
export const verifyDeliveryOtpSchema = verifyOtpSchema;
export const updateDriverLocationSchema = updateLocationSchema;

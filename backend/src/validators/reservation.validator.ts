import { z } from 'zod';
import { objectIdSchema } from './common.validator';

// ============================================================
// Reservation Validators
// ============================================================

export const createReservationSchema = z.object({
    branchId: objectIdSchema,
    customerId: objectIdSchema.optional(),
    partySize: z.number().int().min(1, 'Party size must be at least 1'),
    startTime: z.coerce.date(),
    endTime: z.coerce.date(),
    specialRequests: z.string().max(500).optional().default(''),
    source: z.enum(['web', 'app', 'phone', 'walk-in']).default('web'),
}).refine(
    (data) => data.endTime > data.startTime,
    { message: 'End time must be after start time', path: ['endTime'] }
);

export const updateReservationStatusSchema = z.object({
    status: z.enum(['pending', 'confirmed', 'cancelled', 'completed', 'no-show', 'late']),
});

export const reservationQuerySchema = z.object({
    branchId: z.string().optional(),
    date: z.string().optional(),
    status: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});

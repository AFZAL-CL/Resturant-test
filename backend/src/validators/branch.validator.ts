import { z } from 'zod';
import { objectIdSchema, geoPointSchema } from './common.validator';

// ============================================================
// Branch Validators
// ============================================================

const deliveryZoneSchema = z.object({
    name: z.string().min(1),
    radius: z.number().min(0.1),
    fee: z.number().min(0),
});

const operatingHoursSchema = z.object({
    monday: z.object({ open: z.string(), close: z.string() }).optional(),
    tuesday: z.object({ open: z.string(), close: z.string() }).optional(),
    wednesday: z.object({ open: z.string(), close: z.string() }).optional(),
    thursday: z.object({ open: z.string(), close: z.string() }).optional(),
    friday: z.object({ open: z.string(), close: z.string() }).optional(),
    saturday: z.object({ open: z.string(), close: z.string() }).optional(),
    sunday: z.object({ open: z.string(), close: z.string() }).optional(),
});

export const createBranchSchema = z.object({
    name: z.string().min(1, 'Branch name is required').max(200),
    address: z.string().min(1, 'Address is required'),
    location: geoPointSchema.optional(),
    phone: z.string().min(10).max(15),
    managerId: objectIdSchema.optional(),
    deliveryZones: z.array(deliveryZoneSchema).optional().default([]),
    operatingHours: operatingHoursSchema.optional(),
    holidays: z.array(z.coerce.date()).optional().default([]),
});

export const updateBranchSchema = createBranchSchema.partial();

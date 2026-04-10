import { z } from 'zod';
import { objectIdSchema } from './common.validator';

// ============================================================
// Table Validators
// ============================================================

export const createTableSchema = z.object({
    branchId: objectIdSchema,
    number: z.string().min(1, 'Table number is required'),
    capacity: z.number().int().min(1, 'Capacity must be at least 1'),
    shape: z.enum(['round', 'square', 'rectangle']).default('square'),
    coordinates: z.object({
        x: z.number(),
        y: z.number(),
    }).default({ x: 0, y: 0 }),
    rotation: z.number().default(0),
    floor: z.number().int().default(1),
});

export const updateTableSchema = createTableSchema.partial();

export const lockTableSchema = z.object({
    lockedBy: z.string().min(1, 'lockedBy identifier is required'),
    durationInMinutes: z.number().int().min(1).max(60).default(10),
});

export const unlockTableSchema = z.object({
    lockedBy: z.string().min(1, 'lockedBy identifier is required'),
});

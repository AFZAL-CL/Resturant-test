import { z } from 'zod';
import { objectIdSchema } from './common.validator';

// ============================================================
// Menu Validators
// ============================================================

const modifierOptionSchema = z.object({
    name: z.string().min(1),
    price: z.number().min(0).default(0),
    isDefault: z.boolean().default(false),
});

const modifierGroupSchema = z.object({
    name: z.string().min(1),
    required: z.boolean().default(false),
    minSelect: z.number().int().min(0).default(0),
    maxSelect: z.number().int().min(1).default(1),
    options: z.array(modifierOptionSchema).min(1),
});

export const createMenuItemSchema = z.object({
    branchId: objectIdSchema.nullable().optional(),
    name: z.string().min(1, 'Name is required').max(200),
    description: z.string().max(1000).optional().default(''),
    price: z.number().min(0, 'Price must be positive'),
    category: z.string().min(1, 'Category is required'),
    categoryId: objectIdSchema.optional(),
    image: z.string().url().optional().or(z.literal('')),
    isAvailable: z.boolean().default(true),
    isVegetarian: z.boolean().default(false),
    isSpicy: z.boolean().default(false),
    prepTime: z.number().int().min(0).default(15),
    stock: z.number().int().min(-1).default(-1), // -1 = unlimited
    allergens: z.array(z.enum(['nuts', 'dairy', 'gluten', 'shellfish', 'soy', 'egg', 'fish', 'sesame'])).default([]),
    modifierGroups: z.array(modifierGroupSchema).optional().default([]),
    scheduling: z.object({
        availableFrom: z.string().optional(), // HH:mm
        availableTo: z.string().optional(),
    }).optional(),
});

export const updateMenuItemSchema = createMenuItemSchema.partial();

export const menuQuerySchema = z.object({
    category: z.string().optional(),
    categoryId: z.string().optional(),
    isVegetarian: z.coerce.boolean().optional(),
    allergenFree: z.string().optional(), // comma-separated allergens to exclude
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
});

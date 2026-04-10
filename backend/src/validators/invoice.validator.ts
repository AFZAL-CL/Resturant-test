import { z } from 'zod';
import { objectIdSchema } from './common.validator';

// ============================================================
// Invoice Validators
// ============================================================

export const createInvoiceSchema = z.object({
    branchId: objectIdSchema,
    orderIds: z.array(objectIdSchema).min(1, 'At least one order is required'),
    paymentMethod: z.enum(['cash', 'card', 'upi', 'wallet', 'razorpay']),
    discount: z.number().min(0).default(0),
    transactionId: z.string().optional(),
});

export const invoiceQuerySchema = z.object({
    branchId: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});

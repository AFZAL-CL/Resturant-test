import { z } from 'zod';

// ============================================================
// Auth Validators
// ============================================================

// Password strength: 8+ chars, uppercase, lowercase, number, special char
const passwordSchema = z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Invalid email format'),
    phone: z.string().min(10, 'Phone must be at least 10 digits').max(15),
    password: passwordSchema,
    role: z.enum(['admin', 'manager', 'staff', 'driver', 'customer']).default('customer'),
    driverDetails: z.object({
        vehicleType: z.string().min(1),
        licenseNumber: z.string().min(1),
    }).optional(),
});

export const loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const forgotPasswordSchema = z.object({
    email: z.string().email('Invalid email format'),
});

export const resetPasswordSchema = z.object({
    token: z.string().min(1, 'Reset token is required'),
    password: passwordSchema,
});

export const logoutSchema = z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
});

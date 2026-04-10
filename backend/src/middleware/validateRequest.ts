import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

// ============================================================
// Validate Request Middleware
// Validates req.body, req.params, and req.query with Zod.
// ============================================================

interface ValidationSchemas {
    body?: ZodSchema;
    params?: ZodSchema;
    query?: ZodSchema;
}

export const validateRequest = (schemas: ValidationSchemas) => {
    return (req: Request, _res: Response, next: NextFunction) => {
        const errors: any[] = [];

        if (schemas.body) {
            const result = schemas.body.safeParse(req.body);
            if (!result.success) {
                errors.push(...result.error.errors.map((e) => ({
                    location: 'body',
                    field: e.path.join('.'),
                    message: e.message,
                    code: e.code,
                })));
            } else {
                req.body = result.data;
            }
        }

        if (schemas.params) {
            const result = schemas.params.safeParse(req.params);
            if (!result.success) {
                errors.push(...result.error.errors.map((e) => ({
                    location: 'params',
                    field: e.path.join('.'),
                    message: e.message,
                    code: e.code,
                })));
            } else {
                (req as any).params = result.data;
            }
        }

        if (schemas.query) {
            const result = schemas.query.safeParse(req.query);
            if (!result.success) {
                errors.push(...result.error.errors.map((e) => ({
                    location: 'query',
                    field: e.path.join('.'),
                    message: e.message,
                    code: e.code,
                })));
            } else {
                (req as any).query = result.data;
            }
        }

        if (errors.length > 0) {
            return _res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Validation failed',
                    details: errors,
                },
            });
        }

        next();
    };
};

export default validateRequest;

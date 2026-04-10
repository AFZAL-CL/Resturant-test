import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError';
import logger from '../utils/logger';

// ============================================================
// Global Error Handler Middleware
// Catches all errors, formats them consistently, and logs them.
// ============================================================

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction
): void => {
    const requestId = (req as any).requestId || 'unknown';

    // Default error values
    let statusCode = 500;
    let code = 'INTERNAL_ERROR';
    let message = 'Internal server error';
    let details: any = undefined;

    // ApiError (our custom errors)
    if (err instanceof ApiError) {
        statusCode = err.statusCode;
        code = err.code;
        message = err.message;
        details = err.details;
    }
    // Zod validation errors
    else if (err instanceof ZodError) {
        statusCode = 400;
        code = 'VALIDATION_ERROR';
        message = 'Validation failed';
        details = err.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
            code: e.code,
        }));
    }
    // Mongoose validation errors
    else if (err instanceof mongoose.Error.ValidationError) {
        statusCode = 400;
        code = 'VALIDATION_ERROR';
        message = 'Database validation failed';
        details = Object.values(err.errors).map((e) => ({
            field: e.path,
            message: e.message,
        }));
    }
    // Mongoose cast errors (invalid ObjectId)
    else if (err instanceof mongoose.Error.CastError) {
        statusCode = 400;
        code = 'INVALID_ID';
        message = `Invalid ${err.path}: ${err.value}`;
    }
    // Mongoose duplicate key errors
    else if ((err as any).code === 11000) {
        statusCode = 409;
        code = 'DUPLICATE_KEY';
        const field = Object.keys((err as any).keyValue || {}).join(', ');
        message = `Duplicate value for field: ${field}`;
    }
    // JWT errors
    else if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        code = 'INVALID_TOKEN';
        message = 'Invalid token';
    }
    else if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        code = 'TOKEN_EXPIRED';
        message = 'Token has expired';
    }
    // SyntaxError (invalid JSON body)
    else if (err instanceof SyntaxError && 'body' in err) {
        statusCode = 400;
        code = 'INVALID_JSON';
        message = 'Invalid JSON in request body';
    }

    // Log the error
    if (statusCode >= 500) {
        logger.error('Server error', {
            requestId,
            error: err.message,
            stack: err.stack,
            url: req.originalUrl,
            method: req.method,
        });
    } else {
        logger.warn('Client error', {
            requestId,
            statusCode,
            code,
            message,
            url: req.originalUrl,
            method: req.method,
        });
    }

    // Send response
    const response: any = {
        success: false,
        error: {
            code,
            message,
        },
    };

    if (details) {
        response.error.details = details;
    }

    // Include stack trace only in development
    if (process.env.NODE_ENV === 'development' && err.stack) {
        response.error.stack = err.stack;
    }

    res.status(statusCode).json(response);
};

export default errorHandler;

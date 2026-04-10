// ============================================================
// Custom API Error Class
// Provides structured error responses with HTTP codes.
// ============================================================

export class ApiError extends Error {
    public statusCode: number;
    public code: string;
    public details?: any;
    public isOperational: boolean;

    constructor(
        statusCode: number,
        message: string,
        code: string = 'INTERNAL_ERROR',
        details?: any,
        isOperational: boolean = true
    ) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.isOperational = isOperational;
        Object.setPrototypeOf(this, ApiError.prototype);
        Error.captureStackTrace(this, this.constructor);
    }

    // Factory methods for common errors
    static badRequest(message: string, details?: any): ApiError {
        return new ApiError(400, message, 'BAD_REQUEST', details);
    }

    static unauthorized(message: string = 'Access denied. No token provided.'): ApiError {
        return new ApiError(401, message, 'UNAUTHORIZED');
    }

    static forbidden(message: string = 'Access denied. Insufficient permissions.'): ApiError {
        return new ApiError(403, message, 'FORBIDDEN');
    }

    static notFound(resource: string = 'Resource'): ApiError {
        return new ApiError(404, `${resource} not found`, 'NOT_FOUND');
    }

    static conflict(message: string, details?: any): ApiError {
        return new ApiError(409, message, 'CONFLICT', details);
    }

    static tooMany(message: string = 'Too many requests. Please try again later.'): ApiError {
        return new ApiError(429, message, 'TOO_MANY_REQUESTS');
    }

    static internal(message: string = 'Internal server error'): ApiError {
        return new ApiError(500, message, 'INTERNAL_ERROR', undefined, false);
    }

    static validationError(details: any): ApiError {
        return new ApiError(400, 'Validation failed', 'VALIDATION_ERROR', details);
    }
}

export default ApiError;

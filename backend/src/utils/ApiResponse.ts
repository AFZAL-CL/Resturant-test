import { Response } from 'express';

// ============================================================
// Standardized API Response Wrapper
// Consistent shape for all API responses.
// ============================================================

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ApiResponseBody<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: {
        code: string;
        message: string;
        details?: any;
    };
    meta?: PaginationMeta;
}

export class ApiResponse {
    static success<T>(res: Response, data: T, message?: string, statusCode: number = 200): Response {
        const body: ApiResponseBody<T> = {
            success: true,
            data,
        };
        if (message) body.message = message;
        return res.status(statusCode).json(body);
    }

    static created<T>(res: Response, data: T, message?: string): Response {
        return ApiResponse.success(res, data, message, 201);
    }

    static paginated<T>(
        res: Response,
        data: T[],
        total: number,
        page: number,
        limit: number
    ): Response {
        const body: ApiResponseBody<T[]> = {
            success: true,
            data,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
        return res.status(200).json(body);
    }

    static message(res: Response, message: string, statusCode: number = 200): Response {
        return res.status(statusCode).json({
            success: true,
            message,
        });
    }

    static error(
        res: Response,
        statusCode: number,
        message: string,
        code: string = 'ERROR',
        details?: any
    ): Response {
        const body: ApiResponseBody = {
            success: false,
            error: {
                code,
                message,
            },
        };
        if (details) body.error!.details = details;
        return res.status(statusCode).json(body);
    }
}

export default ApiResponse;

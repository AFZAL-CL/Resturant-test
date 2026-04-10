import { Request, Response, NextFunction } from 'express';

// ============================================================
// Async Handler Wrapper
// Catches errors from async route handlers and passes them
// to the global error handler — eliminates try/catch boilerplate.
// ============================================================

type AsyncFunction = (req: Request, res: Response, next: NextFunction) => Promise<any>;

export const asyncHandler = (fn: AsyncFunction) => {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

export default asyncHandler;

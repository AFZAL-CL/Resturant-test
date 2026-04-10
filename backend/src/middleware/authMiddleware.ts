import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';
import logger from '../utils/logger';
import { IUser } from '../models/User';

// ============================================================
// Auth Middleware — JWT verification & role authorization
// ============================================================

export interface AuthRequest extends Request {
    user?: {
        id: string;
        role: string;
    };
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token || token === 'null' || token === 'undefined') {
        return res.status(401).json({
            success: false,
            error: { code: 'UNAUTHORIZED', message: 'Access denied. No token provided.' },
        });
    }

    try {
        const decoded = jwt.verify(token, config.jwtSecret);
        req.user = decoded as any;
        next();
    } catch (error) {
        logger.warn('Token verification failed', { error: (error as Error).message });
        res.status(401).json({
            success: false,
            error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token.' },
        });
    }
};

export const optionalAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (token && token !== 'null' && token !== 'undefined') {
        try {
            const decoded = jwt.verify(token, config.jwtSecret);
            req.user = decoded as any;
        } catch {
            // Silently ignore invalid token for optional auth
        }
    }
    next();
};

export const authorize = (...roles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: { code: 'UNAUTHORIZED', message: 'Access denied. User not authenticated.' },
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                error: { code: 'FORBIDDEN', message: 'Access denied. Insufficient permissions.' },
            });
        }

        next();
    };
};

// Backward compatibility aliases
export const verifyToken = authenticate;
export const optionalVerifyToken = optionalAuth;
export const authorizeRole = (roles: string[]) => authorize(...roles);

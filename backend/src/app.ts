import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import mongoSanitize from 'express-mongo-sanitize';
import { createServer } from 'http';
import config from './config';
import logger from './utils/logger';
import { initWebSocket } from './services/websocketService';
import { errorHandler } from './middleware/errorHandler';
import { requestIdMiddleware } from './middleware/requestId';
import { generalLimiter } from './middleware/rateLimiter';

// Import Routes
import authRoutes from './routes/authRoutes';
import branchRoutes from './routes/branchRoutes';
import tableRoutes from './routes/tableRoutes';
import reservationRoutes from './routes/reservationRoutes';
import menuRoutes from './routes/menuRoutes';
import orderRoutes from './routes/orderRoutes';
import invoiceRoutes from './routes/invoiceRoutes';
import deliveryRoutes from './routes/deliveryRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import loyaltyRoutes from './routes/loyaltyRoutes';
import notificationRoutes from './routes/notificationRoutes';
import driverRoutes from './routes/driverRoutes';
import userRoutes from './routes/userRoutes';
import paymentRoutes from './routes/paymentRoutes';
import couponRoutes from './routes/couponRoutes';
import reviewRoutes from './routes/reviewRoutes';
import addressRoutes from './routes/addressRoutes';
import favoriteRoutes from './routes/favoriteRoutes';
import categoryRoutes from './routes/categoryRoutes';

// ============================================================
// Express Application Setup
// ============================================================
const app = express();
const httpServer = createServer(app);
const io = initWebSocket(httpServer);

// ============================================================
// Global Middleware Stack
// ============================================================

// Request ID for correlation
app.use(requestIdMiddleware);

// Security headers
app.use(helmet({
    contentSecurityPolicy: config.isProduction ? undefined : false,
    crossOriginEmbedderPolicy: false,
}));

// CORS configuration
app.use(cors({
    origin: config.corsOrigins.includes('*') ? '*' : config.corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    credentials: true,
}));

// Body parsing with size limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// NoSQL injection prevention
app.use(mongoSanitize());

// Compression
app.use(compression());

// HTTP request logging
app.use(morgan(config.isProduction ? 'combined' : 'dev', {
    stream: {
        write: (message: string) => logger.info(message.trim()),
    },
}));

// Rate limiting (general)
if (!config.isTest) {
    app.use(generalLimiter);
}

// ============================================================
// Health Check Endpoint (before versioned routes)
// ============================================================
import mongoose from 'mongoose'; // Only for health check status check, not connection

app.get('/api/health', (_req, res) => {
    const healthStatus = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.env,
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + 'MB',
        },
    };
    const statusCode = healthStatus.database === 'connected' ? 200 : 503;
    res.status(statusCode).json(healthStatus);
});

// ============================================================
// API Routes (versioned under /api/v1)
// ============================================================

const apiPrefix = config.apiPrefix; // /api/v1

app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/users`, userRoutes);
app.use(`${apiPrefix}/branches`, branchRoutes);
app.use(`${apiPrefix}/tables`, tableRoutes);
app.use(`${apiPrefix}/reservations`, reservationRoutes);
app.use(`${apiPrefix}/menu`, menuRoutes);
app.use(`${apiPrefix}/orders`, orderRoutes);
app.use(`${apiPrefix}/invoices`, invoiceRoutes);
app.use(`${apiPrefix}/delivery`, deliveryRoutes);
app.use(`${apiPrefix}/analytics`, analyticsRoutes);
app.use(`${apiPrefix}/loyalty`, loyaltyRoutes);
app.use(`${apiPrefix}/notifications`, notificationRoutes);
app.use(`${apiPrefix}/driver`, driverRoutes);
app.use(`${apiPrefix}/payments`, paymentRoutes);
app.use(`${apiPrefix}/coupons`, couponRoutes);
app.use(`${apiPrefix}/reviews`, reviewRoutes);
app.use(`${apiPrefix}/addresses`, addressRoutes);
app.use(`${apiPrefix}/favorites`, favoriteRoutes);
app.use(`${apiPrefix}/categories`, categoryRoutes);

// Backward compatibility — also serve on /api/* for existing clients
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/loyalty', loyaltyRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/categories', categoryRoutes);

// Root endpoint
app.get('/', (_req, res) => {
    res.json({
        name: 'Restaurant & Cafe Backend API',
        version: '2.0.0',
        docs: '/api/health',
    });
});

// 404 handler for unknown routes
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: 'The requested endpoint does not exist',
        },
    });
});

// Global error handler (must be last middleware)
app.use(errorHandler);

export { app, io, httpServer };

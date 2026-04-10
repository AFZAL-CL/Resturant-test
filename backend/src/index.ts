import mongoose from 'mongoose';
import config from './config';
import logger from './utils/logger';
import { app, httpServer } from './app';
import { CronService } from './services/cronService';

// ============================================================
// Database Connection with Retry Logic
// ============================================================
async function connectDatabase(retries: number = config.mongoRetryAttempts): Promise<void> {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            await mongoose.connect(config.mongoUri, {
                maxPoolSize: config.mongoPoolSize,
            });
            logger.info('✅ Connected to MongoDB', { uri: config.mongoUri.replace(/\/\/.*@/, '//<credentials>@') });
            return;
        } catch (err) {
            logger.error(`MongoDB connection attempt ${attempt}/${retries} failed`, {
                error: (err as Error).message,
            });
            if (attempt === retries) {
                logger.error('❌ Failed to connect to MongoDB after all retries. Exiting.');
                process.exit(1);
            }
            // Exponential backoff: 1s, 2s, 4s, 8s, 16s
            const delay = Math.min(1000 * Math.pow(2, attempt - 1), 16000);
            logger.info(`Retrying in ${delay / 1000}s...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
        }
    }
}

// ============================================================
// Graceful Shutdown
// ============================================================
function gracefulShutdown(signal: string): void {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    httpServer.close(async () => {
        logger.info('HTTP server closed');

        try {
            await mongoose.connection.close();
            logger.info('MongoDB connection closed');
        } catch (err) {
            logger.error('Error closing MongoDB connection', { error: (err as Error).message });
        }

        logger.info('Graceful shutdown complete. Goodbye! 👋');
        process.exit(0);
    });

    // Force shutdown after 30 seconds
    setTimeout(() => {
        logger.error('Graceful shutdown timed out. Forcing exit.');
        process.exit(1);
    }, 30000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any) => {
    logger.error('Unhandled Promise Rejection', { error: reason?.message || reason });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
    process.exit(1);
});

// ============================================================
// Start Server
// ============================================================
async function startServer(): Promise<void> {
    await connectDatabase();

    // Initialize background cron jobs
    CronService.init();

    httpServer.listen(config.port, () => {
        logger.info(`🚀 Server running on port ${config.port}`, {
            environment: config.env,
            apiPrefix: config.apiPrefix,
        });
    });
}

startServer();

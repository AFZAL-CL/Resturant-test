import dotenv from 'dotenv';

dotenv.config();

// ============================================================
// Centralized Configuration
// Validates all required env vars on startup and fails fast.
// ============================================================

function requireEnv(key: string, fallback?: string): string {
    const value = process.env[key] || fallback;
    if (!value) {
        console.error(`❌ FATAL: Missing required environment variable: ${key}`);
        process.exit(1);
    }
    return value;
}

function optionalEnv(key: string, fallback: string): string {
    return process.env[key] || fallback;
}

function optionalInt(key: string, fallback: number): number {
    const val = process.env[key];
    return val ? parseInt(val, 10) : fallback;
}

const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

const config = {
    env: optionalEnv('NODE_ENV', 'development'),
    isProduction,
    isTest,

    // Server
    port: optionalInt('PORT', 5000),
    apiPrefix: '/api/v1',

    // Database
    mongoUri: requireEnv('MONGODB_URI', isTest
        ? 'mongodb://127.0.0.1:27017/restaurant-test-db'
        : 'mongodb://127.0.0.1:27017/restaurant-db'),
    mongoPoolSize: optionalInt('MONGO_POOL_SIZE', 10),
    mongoRetryAttempts: optionalInt('MONGO_RETRY_ATTEMPTS', 5),

    // JWT
    jwtSecret: requireEnv('JWT_SECRET'),
    jwtRefreshSecret: requireEnv('JWT_REFRESH_SECRET'),
    jwtAccessExpiry: optionalEnv('JWT_ACCESS_EXPIRY', '15m'),
    jwtRefreshExpiry: optionalEnv('JWT_REFRESH_EXPIRY', '7d'),

    // CORS
    corsOrigins: optionalEnv('CORS_ORIGINS', '*').split(',').map((s) => s.trim()),

    // Rate Limiting
    rateLimitWindowMs: optionalInt('RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000), // 15 min
    rateLimitMaxGeneral: optionalInt('RATE_LIMIT_MAX_GENERAL', 100),
    rateLimitMaxAuth: optionalInt('RATE_LIMIT_MAX_AUTH', 5),

    // Razorpay
    razorpayKeyId: optionalEnv('RAZORPAY_KEY_ID', ''),
    razorpayKeySecret: optionalEnv('RAZORPAY_KEY_SECRET', ''),
    razorpayWebhookSecret: optionalEnv('RAZORPAY_WEBHOOK_SECRET', ''),

    // Web Push (VAPID)
    vapidPublicKey: optionalEnv('VAPID_PUBLIC_KEY', ''),
    vapidPrivateKey: optionalEnv('VAPID_PRIVATE_KEY', ''),
    vapidEmail: optionalEnv('VAPID_EMAIL', 'mailto:admin@restaurant.com'),

    // Email (SMTP)
    smtpHost: optionalEnv('SMTP_HOST', ''),
    smtpPort: optionalInt('SMTP_PORT', 587),
    smtpUser: optionalEnv('SMTP_USER', ''),
    smtpPass: optionalEnv('SMTP_PASS', ''),
    smtpFrom: optionalEnv('SMTP_FROM', 'noreply@restaurant.com'),

    // Redis
    redisUrl: optionalEnv('REDIS_URL', ''),

    // Upload
    uploadMaxSizeMb: optionalInt('UPLOAD_MAX_SIZE_MB', 5),
    uploadDir: optionalEnv('UPLOAD_DIR', './uploads'),

    // Loyalty
    loyaltyPointsPerHundred: optionalInt('LOYALTY_POINTS_PER_100', 10),
    loyaltyPointsValue: optionalInt('LOYALTY_POINT_VALUE_PAISE', 100), // 1 point = ₹1

    // Account Security
    maxLoginAttempts: optionalInt('MAX_LOGIN_ATTEMPTS', 5),
    lockoutDurationMinutes: optionalInt('LOCKOUT_DURATION_MINUTES', 30),

    // Kitchen
    maxActiveKitchenOrders: optionalInt('MAX_ACTIVE_KITCHEN_ORDERS', 50),
};

export default config;

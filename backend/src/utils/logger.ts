import winston from 'winston';

// ============================================================
// Structured Logger (Winston)
// - JSON output for production (log aggregation)
// - Colorized console for development
// - Sensitive data masking
// ============================================================

const sensitiveFields = ['password', 'token', 'refreshToken', 'secret', 'otp', 'auth', 'p256dh', 'authorization'];

function maskSensitiveData(obj: any): any {
    if (!obj || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(maskSensitiveData);

    const masked: any = {};
    for (const [key, value] of Object.entries(obj)) {
        if (sensitiveFields.some((f) => key.toLowerCase().includes(f))) {
            masked[key] = '***REDACTED***';
        } else if (typeof value === 'object' && value !== null) {
            masked[key] = maskSensitiveData(value);
        } else {
            masked[key] = value;
        }
    }
    return masked;
}

const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

const logger = winston.createLogger({
    level: isTest ? 'error' : isProduction ? 'info' : 'debug',
    format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        isProduction
            ? winston.format.json()
            : winston.format.combine(
                winston.format.colorize(),
                winston.format.printf(({ timestamp, level, message, requestId, ...meta }) => {
                    const reqId = requestId ? ` [${requestId}]` : '';
                    const metaStr = Object.keys(meta).length > 0
                        ? ` ${JSON.stringify(maskSensitiveData(meta))}`
                        : '';
                    return `${timestamp} ${level}${reqId}: ${message}${metaStr}`;
                })
            )
    ),
    transports: [
        new winston.transports.Console(),
    ],
    silent: isTest,
});

export { maskSensitiveData };
export default logger;

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import config from '../config';
import User, { IUser } from '../models/User';
import { ApiError } from '../utils/ApiError';
import logger from '../utils/logger';

// ============================================================
// Auth Service — Business logic for authentication
// ============================================================

export class AuthService {

    // Hash a password
    static async hashPassword(password: string): Promise<string> {
        const salt = await bcrypt.genSalt(12);
        return bcrypt.hash(password, salt);
    }

    // Compare password
    static async comparePassword(candidate: string, hashed: string): Promise<boolean> {
        return bcrypt.compare(candidate, hashed);
    }

    // Generate access token (short-lived)
    static generateAccessToken(user: IUser): string {
        return jwt.sign(
            { id: user._id, role: user.role },
            config.jwtSecret,
            { expiresIn: config.jwtAccessExpiry as any }
        );
    }

    // Generate refresh token (long-lived)
    static generateRefreshToken(user: IUser): string {
        return jwt.sign(
            { id: user._id },
            config.jwtRefreshSecret,
            { expiresIn: config.jwtRefreshExpiry as any }
        );
    }

    // Verify access token
    static verifyAccessToken(token: string): any {
        return jwt.verify(token, config.jwtSecret);
    }

    // Verify refresh token
    static verifyRefreshToken(token: string): any {
        return jwt.verify(token, config.jwtRefreshSecret);
    }

    // Check account lockout
    static isAccountLocked(user: IUser): boolean {
        if (user.lockUntil && user.lockUntil > new Date()) {
            return true;
        }
        return false;
    }

    // Handle failed login attempt
    static async handleFailedLogin(user: IUser): Promise<void> {
        const attempts = user.failedLoginAttempts + 1;
        const update: any = { failedLoginAttempts: attempts };

        if (attempts >= config.maxLoginAttempts) {
            update.lockUntil = new Date(Date.now() + config.lockoutDurationMinutes * 60 * 1000);
            logger.warn('Account locked due to too many failed attempts', {
                userId: user._id,
                attempts,
                lockUntil: update.lockUntil,
            });
        }

        await User.findByIdAndUpdate(user._id, update);
    }

    // Reset failed login attempts
    static async resetLoginAttempts(user: IUser): Promise<void> {
        if (user.failedLoginAttempts > 0) {
            await User.findByIdAndUpdate(user._id, {
                failedLoginAttempts: 0,
                lockUntil: undefined,
            });
        }
    }

    // Generate password reset token
    static generateResetToken(): { token: string; hashedToken: string; expires: Date } {
        const token = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
        const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        return { token, hashedToken, expires };
    }

    // Generate email verification token
    static generateVerificationToken(): string {
        return crypto.randomBytes(32).toString('hex');
    }

    // Register user
    static async register(data: {
        name: string;
        email: string;
        phone: string;
        password: string;
        role?: string;
        driverDetails?: any;
    }): Promise<{ user: IUser; accessToken: string; refreshToken: string }> {
        // Check existing user
        const existingUser = await User.findOne({
            $or: [{ email: data.email }, { phone: data.phone }],
        });
        if (existingUser) {
            const field = existingUser.email === data.email ? 'email' : 'phone';
            throw ApiError.conflict(`A user with this ${field} already exists`);
        }

        const hashedPassword = await AuthService.hashPassword(data.password);

        const user = await User.create({
            name: data.name,
            email: data.email,
            phone: data.phone,
            password: hashedPassword,
            role: data.role || 'customer',
            driverDetails: data.driverDetails,
        });

        const accessToken = AuthService.generateAccessToken(user);
        const refreshToken = AuthService.generateRefreshToken(user);

        user.refreshToken = refreshToken;
        await user.save();

        return { user, accessToken, refreshToken };
    }

    // Login user
    static async login(email: string, password: string): Promise<{
        user: IUser;
        accessToken: string;
        refreshToken: string;
    }> {
        const user = await User.findOne({ email, isDeleted: { $ne: true } });
        if (!user) {
            throw ApiError.unauthorized('Invalid credentials');
        }

        // Check account lockout
        if (AuthService.isAccountLocked(user)) {
            const lockTime = Math.ceil(
                ((user.lockUntil!.getTime() - Date.now()) / 1000 / 60)
            );
            throw ApiError.tooMany(
                `Account temporarily locked. Try again in ${lockTime} minutes.`
            );
        }

        if (!user.password) {
            throw ApiError.unauthorized('Invalid credentials');
        }

        const isPasswordValid = await AuthService.comparePassword(password, user.password);
        if (!isPasswordValid) {
            await AuthService.handleFailedLogin(user);
            throw ApiError.unauthorized('Invalid credentials');
        }

        // Reset failed attempts on successful login
        await AuthService.resetLoginAttempts(user);

        const accessToken = AuthService.generateAccessToken(user);
        const refreshToken = AuthService.generateRefreshToken(user);

        // Refresh token rotation — store new token
        user.refreshToken = refreshToken;
        await user.save();

        return { user, accessToken, refreshToken };
    }

    // Refresh access token
    static async refreshAccessToken(oldRefreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }> {
        let decoded: any;
        try {
            decoded = AuthService.verifyRefreshToken(oldRefreshToken);
        } catch {
            throw ApiError.unauthorized('Invalid or expired refresh token');
        }

        const user = await User.findById(decoded.id);
        if (!user || user.refreshToken !== oldRefreshToken) {
            // Token reuse detected — possible theft. Invalidate all tokens.
            if (user) {
                user.refreshToken = undefined;
                await user.save();
            }
            throw ApiError.unauthorized('Invalid refresh token. Please login again.');
        }

        // Rotate tokens
        const accessToken = AuthService.generateAccessToken(user);
        const refreshToken = AuthService.generateRefreshToken(user);

        user.refreshToken = refreshToken;
        await user.save();

        return { accessToken, refreshToken };
    }

    // Logout
    static async logout(userId: string): Promise<void> {
        await User.findByIdAndUpdate(userId, { refreshToken: undefined });
    }
}

export default AuthService;

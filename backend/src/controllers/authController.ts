import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, phone, password, role, driverDetails } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email or phone.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const newUser = new User({
            name,
            email,
            phone,
            password: hashedPassword,
            role: role || 'customer',
            driverDetails: role === 'driver' ? {
                ...driverDetails,
                earnings: 0,
                isAvailable: true
            } : undefined
        });

        await newUser.save();

        res.status(201).json({ message: 'User registered successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        console.log('Login attempt:', { email, password });

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }

        // Check password
        if (!user.password) {
            return res.status(400).json({ message: 'Invalid credentials. (No password set)' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }

        // Generate Access Token (Short-lived)
        const accessToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET || 'default_secret',
            { expiresIn: '15m' }
        );

        // Generate Refresh Token (Long-lived)
        const refreshToken = jwt.sign(
            { id: user._id },
            process.env.JWT_REFRESH_SECRET || 'refresh_secret',
            { expiresIn: '7d' }
        );

        // Store Refresh Token in DB (Simple approach: just one token per user for now, or array)
        // Ideally we should have a separate RefreshToken model, but let's add a field to User for simplicity
        // or just send it. But to invalidate, we need state.
        // Let's assume we just verify signature for now, but for "better security" as requested,
        // we should store it.
        // Let's add 'refreshToken' field to User model first.
        user.refreshToken = refreshToken;
        await user.save();

        res.json({
            token: accessToken,
            refreshToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                driverDetails: user.driverDetails
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

export const refreshToken = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return res.status(401).json({ message: 'Refresh Token is required' });
        }

        // Verify token
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'refresh_secret') as any;

        // Check if user exists and token matches
        const user = await User.findById(decoded.id);
        if (!user || user.refreshToken !== refreshToken) {
            return res.status(403).json({ message: 'Invalid Refresh Token' });
        }

        // Generate new Access Token
        const accessToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET || 'default_secret',
            { expiresIn: '15m' }
        );

        res.json({ token: accessToken });
    } catch (error) {
        res.status(403).json({ message: 'Invalid Refresh Token', error });
    }
};

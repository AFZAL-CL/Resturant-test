import { Request, Response } from 'express';
import User from '../models/User';
import bcrypt from 'bcryptjs';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
    const { role } = req.query;
    const query: any = {};
    if (role) {
        query.role = role;
    }
    const users = await User.find(query).select('-password');
    return ApiResponse.success(res, users);
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) throw ApiError.notFound('User');
    return ApiResponse.success(res, user);
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, phone, role, driverDetails, password } = req.body;
    const updateData: any = { name, email, phone, role };

    if (password) {
        // Ideally should use AuthService.hashPassword
        const salt = await bcrypt.genSalt(10);
        updateData.password = await bcrypt.hash(password, salt);
    }

    if (role === 'driver' && driverDetails) {
        updateData.driverDetails = driverDetails;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-password');
    if (!user) throw ApiError.notFound('User');

    return ApiResponse.success(res, user, 'User updated successfully');
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) throw ApiError.notFound('User');
    return ApiResponse.success(res, null, 'User deleted successfully');
});

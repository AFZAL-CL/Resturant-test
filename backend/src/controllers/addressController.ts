import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Address from '../models/Address';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';

// ============================================================
// Address Controller
// ============================================================

export const createAddress = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;

    // If this is the first address or isDefault is true, unset other defaults
    if (req.body.isDefault) {
        await Address.updateMany({ userId }, { isDefault: false });
    }

    const addressCount = await Address.countDocuments({ userId });
    const isDefault = req.body.isDefault || addressCount === 0; // First address is always default

    const address = await Address.create({ ...req.body, userId, isDefault });

    ApiResponse.created(res, address);
});

export const getAddresses = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const addresses = await Address.find({ userId }).sort({ isDefault: -1, createdAt: -1 });
    ApiResponse.success(res, addresses);
});

export const updateAddress = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const { id } = req.params;

    if (req.body.isDefault) {
        await Address.updateMany({ userId }, { isDefault: false });
    }

    const address = await Address.findOneAndUpdate(
        { _id: id, userId },
        req.body,
        { new: true }
    );

    if (!address) throw ApiError.notFound('Address');
    ApiResponse.success(res, address);
});

export const deleteAddress = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const { id } = req.params;

    const address = await Address.findOneAndDelete({ _id: id, userId });
    if (!address) throw ApiError.notFound('Address');

    // If deleted the default, make the first remaining one default
    if (address.isDefault) {
        const firstAddress = await Address.findOne({ userId });
        if (firstAddress) {
            firstAddress.isDefault = true;
            await firstAddress.save();
        }
    }

    ApiResponse.message(res, 'Address deleted');
});

export const setDefaultAddress = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const { id } = req.params;

    await Address.updateMany({ userId }, { isDefault: false });
    const address = await Address.findOneAndUpdate(
        { _id: id, userId },
        { isDefault: true },
        { new: true }
    );

    if (!address) throw ApiError.notFound('Address');
    ApiResponse.success(res, address, 'Default address updated');
});

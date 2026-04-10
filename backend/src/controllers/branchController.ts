import { Request, Response } from 'express';
import Branch from '../models/Branch';
import { AuthRequest } from '../middleware/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export const createBranch = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, address, location, phone, managerId, deliveryZones, operatingHours, holidays, taxRate } = req.body;

    const newBranch = new Branch({
        name,
        address,
        location,
        phone,
        managerId,
        deliveryZones,
        operatingHours,
        holidays,
        taxRate
    });

    await newBranch.save();
    return ApiResponse.created(res, newBranch, 'Branch created successfully');
});

export const getBranches = asyncHandler(async (req: Request, res: Response) => {
    const branches = await Branch.find({ isActive: true });
    return ApiResponse.success(res, branches);
});

export const getBranchById = asyncHandler(async (req: Request, res: Response) => {
    const branch = await Branch.findById(req.params.id);
    if (!branch) {
        throw ApiError.notFound('Branch');
    }
    return ApiResponse.success(res, branch);
});

export const updateBranch = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const updatedBranch = await Branch.findByIdAndUpdate(id, req.body, { new: true });

    if (!updatedBranch) {
        throw ApiError.notFound('Branch');
    }
    return ApiResponse.success(res, updatedBranch, 'Branch updated successfully');
});

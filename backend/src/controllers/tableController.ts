import { Request, Response } from 'express';
import Table from '../models/Table';
import { TableService } from '../services/tableService';
import { AuthRequest } from '../middleware/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export const createTable = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { branchId, number, capacity, shape, coordinates, rotation } = req.body;

    const existingTable = await Table.findOne({ branchId, number });
    if (existingTable) {
        throw ApiError.conflict('Table number already exists in this branch.');
    }

    const newTable = new Table({ branchId, number, capacity, shape, coordinates, rotation });
    await newTable.save();
    return ApiResponse.created(res, newTable, 'Table created successfully');
});

export const getTablesByBranch = asyncHandler(async (req: Request, res: Response) => {
    const { branchId } = req.params;
    const tables = await Table.find({ branchId });
    return ApiResponse.success(res, tables);
});

export const getAllTables = asyncHandler(async (req: Request, res: Response) => {
    const tables = await Table.find({});
    return ApiResponse.success(res, tables);
});

export const getTableById = asyncHandler(async (req: Request, res: Response) => {
    const table = await Table.findById(req.params.id);
    if (!table) throw ApiError.notFound('Table');
    return ApiResponse.success(res, table);
});

export const updateTable = asyncHandler(async (req: AuthRequest, res: Response) => {
    const updatedTable = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedTable) throw ApiError.notFound('Table');
    return ApiResponse.success(res, updatedTable, 'Table updated successfully');
});

export const deleteTable = asyncHandler(async (req: AuthRequest, res: Response) => {
    const deletedTable = await Table.findByIdAndDelete(req.params.id);
    if (!deletedTable) throw ApiError.notFound('Table');
    return ApiResponse.success(res, null, 'Table deleted successfully');
});

export const getFloorMap = asyncHandler(async (req: Request, res: Response) => {
    const { branchId } = req.params;
    const floorMap = await TableService.getFloorMap(branchId);
    return ApiResponse.success(res, floorMap);
});

export const lockTable = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { lockedBy, durationInMinutes } = req.body;

    // Using loose type for req.body if lockedBy is not in auth token (e.g. anonymous kiosk)
    // But typically lockedBy might be device ID or user ID
    if (!lockedBy) throw ApiError.badRequest('lockedBy is required');

    const result = await TableService.lockTable(id, lockedBy, durationInMinutes);
    return ApiResponse.success(res, result);
});

export const unlockTable = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { lockedBy } = req.body;

    if (!lockedBy) throw ApiError.badRequest('lockedBy is required');

    await TableService.unlockTable(id, lockedBy);
    return ApiResponse.success(res, null, 'Table unlocked successfully');
});

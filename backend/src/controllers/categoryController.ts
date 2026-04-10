import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Category from '../models/Category';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';

// ============================================================
// Category Controller
// ============================================================

export const createCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
    const category = await Category.create(req.body);
    ApiResponse.created(res, category);
});

export const getCategories = asyncHandler(async (req: Request, res: Response) => {
    const { active } = req.query;
    const query: any = {};
    if (active === 'true') query.isActive = true;

    const categories = await Category.find(query)
        .sort({ displayOrder: 1, name: 1 })
        .populate('parentCategoryId', 'name');

    ApiResponse.success(res, categories);
});

export const getCategoryById = asyncHandler(async (req: Request, res: Response) => {
    const category = await Category.findById(req.params.id);
    if (!category) throw ApiError.notFound('Category');
    ApiResponse.success(res, category);
});

export const updateCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!category) throw ApiError.notFound('Category');
    ApiResponse.success(res, category, 'Category updated');
});

export const deleteCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
    // Check if category has children
    const childCount = await Category.countDocuments({ parentCategoryId: req.params.id });
    if (childCount > 0) {
        throw ApiError.conflict('Cannot delete category with subcategories. Delete or reassign them first.');
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) throw ApiError.notFound('Category');
    ApiResponse.message(res, 'Category deleted');
});

export const reorderCategories = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { order } = req.body; // [{ id: string, displayOrder: number }]

    const operations = order.map((item: any) => ({
        updateOne: {
            filter: { _id: item.id },
            update: { displayOrder: item.displayOrder },
        },
    }));

    await Category.bulkWrite(operations);
    ApiResponse.message(res, 'Categories reordered');
});

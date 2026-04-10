import { Request, Response } from 'express';
import MenuItem from '../models/Menu';
import { AuthRequest } from '../middleware/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export const createMenuItem = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { branchId, name, description, price, category, image, isAvailable, modifiers, allergens, prepTime, isVegetarian, isVegan, isGlutenFree, calories } = req.body;

    const newMenuItem = new MenuItem({
        branchId,
        name,
        description,
        price,
        category,
        image,
        isAvailable,
        modifiers,
        allergens,
        prepTime,
        isVegetarian,
        isVegan,
        isGlutenFree,
        calories
    });

    await newMenuItem.save();
    return ApiResponse.created(res, newMenuItem, 'Menu item created successfully');
});

export const getMenuByBranch = asyncHandler(async (req: Request, res: Response) => {
    const { branchId } = req.params;
    const { category } = req.query;

    const query: any = {
        $or: [
            { branchId: branchId },
            { branchId: null },
            { branchId: { $exists: false } }
        ]
    };

    if (category) {
        query.category = category;
    }

    const menuItems = await MenuItem.find(query);
    return ApiResponse.success(res, menuItems);
});

export const getAllMenu = asyncHandler(async (req: Request, res: Response) => {
    const { category } = req.query;
    const query: any = {};
    if (category) {
        query.category = category;
    }
    const menuItems = await MenuItem.find(query);
    return ApiResponse.success(res, menuItems);
});

export const updateMenuItem = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const updatedMenuItem = await MenuItem.findByIdAndUpdate(id, req.body, { new: true });

    if (!updatedMenuItem) {
        throw ApiError.notFound('Menu item');
    }
    return ApiResponse.success(res, updatedMenuItem, 'Menu item updated successfully');
});

export const deleteMenuItem = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const deletedMenuItem = await MenuItem.findByIdAndDelete(id);

    if (!deletedMenuItem) {
        throw ApiError.notFound('Menu item');
    }
    return ApiResponse.success(res, null, 'Menu item deleted successfully');
});

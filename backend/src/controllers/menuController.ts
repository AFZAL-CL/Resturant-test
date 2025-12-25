import { Request, Response } from 'express';
import MenuItem from '../models/Menu';
import { AuthRequest } from '../middleware/authMiddleware';
import { broadcast } from '../services/websocketService';

export const createMenuItem = async (req: Request, res: Response) => {
    try {
        const { branchId, name, description, price, category, image, isAvailable, modifiers } = req.body;

        const newMenuItem = new MenuItem({
            branchId,
            name,
            description,
            price,
            category,
            image,
            isAvailable,
            modifiers
        });

        await newMenuItem.save();
        res.status(201).json(newMenuItem);
    } catch (error) {
        res.status(500).json({ message: 'Error creating menu item', error });
    }
};

export const getMenuByBranch = async (req: Request, res: Response) => {
    try {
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
        res.json(menuItems);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching menu', error });
    }
};

export const getAllMenu = async (req: Request, res: Response) => {
    try {
        const { category } = req.query;
        const query: any = {};
        if (category) {
            query.category = category;
        }
        const menuItems = await MenuItem.find(query);
        res.json(menuItems);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching menu', error });
    }
};

export const updateMenuItem = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const updatedMenuItem = await MenuItem.findByIdAndUpdate(id, req.body, { new: true });
        if (!updatedMenuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }
        res.json(updatedMenuItem);
    } catch (error) {
        res.status(500).json({ message: 'Error updating menu item', error });
    }
};

export const deleteMenuItem = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const deletedMenuItem = await MenuItem.findByIdAndDelete(id);
        if (!deletedMenuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }
        res.json({ message: 'Menu item deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting menu item', error });
    }
};

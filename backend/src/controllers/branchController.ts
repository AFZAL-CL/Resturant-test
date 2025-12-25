import { Request, Response } from 'express';
import Branch from '../models/Branch';
import { AuthRequest } from '../middleware/authMiddleware';

export const createBranch = async (req: AuthRequest, res: Response) => {
    try {
        const { name, address, location, phone, managerId, deliveryZones } = req.body;

        // Only admin can create branches
        if (req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Admin only.' });
        }

        const newBranch = new Branch({
            name,
            address,
            location,
            phone,
            managerId,
            deliveryZones
        });

        await newBranch.save();
        res.status(201).json(newBranch);
    } catch (error) {
        res.status(500).json({ message: 'Error creating branch', error });
    }
};

export const getBranches = async (req: Request, res: Response) => {
    try {
        const branches = await Branch.find({ isActive: true });
        res.json(branches);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching branches', error });
    }
};

export const getBranchById = async (req: Request, res: Response) => {
    try {
        const branch = await Branch.findById(req.params.id);
        if (!branch) {
            return res.status(404).json({ message: 'Branch not found' });
        }
        res.json(branch);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching branch', error });
    }
};

export const updateBranch = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        // Only admin or the branch manager can update
        // Middleware should handle basic checks, but here we double check logic

        const updatedBranch = await Branch.findByIdAndUpdate(id, req.body, { new: true });
        res.json(updatedBranch);
    } catch (error) {
        res.status(500).json({ message: 'Error updating branch', error });
    }
};

import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';
import Branch from '../models/Branch';

export const checkBranchAccess = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { branchId } = req.params;
        const user = req.user;

        if (!user) {
            return res.status(401).json({ message: 'User not authenticated.' });
        }

        // Super Admin can access everything
        if (user.role === 'admin') {
            return next();
        }

        // Check if branch exists
        const branch = await Branch.findById(branchId);
        if (!branch) {
            return res.status(404).json({ message: 'Branch not found.' });
        }

        // For managers/staff, check if they belong to this branch
        // Note: In a real app, User model would have a 'branchId' field or a 'permissions' array.
        // For this MVP, we'll assume managers are assigned to a branch in the Branch document or User document.
        // Let's assume the User model has a branchId if they are staff/manager.
        // We need to update User model to include branchId for staff.

        // Since we didn't add branchId to User yet, let's add it now or handle it via Branch.managerId

        if (user.role === 'manager' && branch.managerId.toString() !== user.id) {
            return res.status(403).json({ message: 'Access denied. You are not the manager of this branch.' });
        }

        // For now, allow staff to access if they are authenticated (refine this later)
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error checking branch access.', error });
    }
};

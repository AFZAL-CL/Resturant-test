import express from 'express';
import { createBranch, getBranches, getBranchById, updateBranch, seedBranches } from '../controllers/branchController';
import { verifyToken, authorizeRole } from '../middleware/authMiddleware';

const router = express.Router();

// Public routes (or protected if needed)
router.post('/seed', seedBranches); // Seed route
router.get('/', getBranches);
router.get('/:id', getBranchById);

// Protected routes
router.post('/', verifyToken, authorizeRole(['admin']), createBranch);
router.put('/:id', verifyToken, authorizeRole(['admin', 'manager']), updateBranch);

export default router;

import express from 'express';
import { createBranch, getBranches, getBranchById, updateBranch } from '../controllers/branchController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createBranchSchema, updateBranchSchema } from '../validators/branch.validator';

const router = express.Router();

router.get('/', getBranches);
router.get('/:id', getBranchById);

router.post('/', authenticate, authorize('admin'), validateRequest({ body: createBranchSchema }), createBranch);
router.put('/:id', authenticate, authorize('admin', 'manager'), validateRequest({ body: updateBranchSchema }), updateBranch);

export default router;

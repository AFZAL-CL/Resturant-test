import express from 'express';
import { createTable, getTablesByBranch, getAllTables, updateTable, deleteTable, getFloorMap, getTableById, lockTable, unlockTable } from '../controllers/tableController';
import { verifyToken, authorizeRole } from '../middleware/authMiddleware';
import { checkBranchAccess } from '../middleware/branchMiddleware';

const router = express.Router();

// Public/Protected based on need. Usually staff/admin need access.
// We'll use checkBranchAccess for branch-specific operations if we had branchId in params for all.
// But here we have branchId in params for getTablesByBranch.

// Specific routes first
// Public access for floor map (Dine In)
router.get('/branch/:branchId/floormap', getFloorMap);
router.get('/branch/:branchId', verifyToken, checkBranchAccess, getTablesByBranch);
router.get('/', getAllTables);

// Public access for QR scan
router.get('/:id', getTableById);
router.post('/:id/lock', lockTable);
router.post('/:id/unlock', unlockTable);

// Admin/Manager only
router.post('/', verifyToken, authorizeRole(['admin', 'manager']), createTable);
router.put('/:id', verifyToken, authorizeRole(['admin', 'manager']), updateTable);
router.delete('/:id', verifyToken, authorizeRole(['admin', 'manager']), deleteTable);

export default router;

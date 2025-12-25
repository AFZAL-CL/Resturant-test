import express from 'express';
import { createMenuItem, getMenuByBranch, getAllMenu, updateMenuItem, deleteMenuItem } from '../controllers/menuController';
import { verifyToken, authorizeRole } from '../middleware/authMiddleware';
import { checkBranchAccess } from '../middleware/branchMiddleware';

const router = express.Router();

// Public (or protected if needed) - Get Menu
router.get('/branch/:branchId', getMenuByBranch);
router.get('/', getAllMenu);

// Admin/Manager only - Manage Menu
router.post('/', verifyToken, authorizeRole(['admin', 'manager']), createMenuItem);
router.put('/:id', verifyToken, authorizeRole(['admin', 'manager']), updateMenuItem);
router.delete('/:id', verifyToken, authorizeRole(['admin', 'manager']), deleteMenuItem);

export default router;

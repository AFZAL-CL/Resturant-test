import express from 'express';
import {
    createMenuItem, getMenuByBranch, getAllMenu,
    updateMenuItem, deleteMenuItem
} from '../controllers/menuController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createMenuItemSchema, updateMenuItemSchema } from '../validators/menu.validator';

const router = express.Router();

// Public
router.get('/', getAllMenu);
router.get('/branch/:branchId', getMenuByBranch);

// Protected (Admin/Manager)
router.use(authenticate);
router.post('/', authorize('admin', 'manager'), validateRequest({ body: createMenuItemSchema }), createMenuItem);
router.put('/:id', authorize('admin', 'manager'), validateRequest({ body: updateMenuItemSchema }), updateMenuItem);
router.delete('/:id', authorize('admin', 'manager'), deleteMenuItem);

export default router;

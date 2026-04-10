import express from 'express';
import { createCategory, getCategories, getCategoryById, updateCategory, deleteCategory, reorderCategories } from '../controllers/categoryController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createCategorySchema, updateCategorySchema } from '../validators/user.validator';

const router = express.Router();

// Public
router.get('/', getCategories);
router.get('/:id', getCategoryById);

// Admin
router.post('/', authenticate, authorize('admin', 'manager'), validateRequest({ body: createCategorySchema }), createCategory);
router.put('/:id', authenticate, authorize('admin', 'manager'), validateRequest({ body: updateCategorySchema }), updateCategory);
router.delete('/:id', authenticate, authorize('admin'), deleteCategory);
router.post('/reorder', authenticate, authorize('admin', 'manager'), reorderCategories);

export default router;

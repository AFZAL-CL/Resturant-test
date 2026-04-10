import express from 'express';
import {
    createTable, getTablesByBranch, getAllTables, getTableById,
    updateTable, deleteTable, getFloorMap, lockTable, unlockTable
} from '../controllers/tableController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createTableSchema, updateTableSchema, lockTableSchema } from '../validators/table.validator';

const router = express.Router();

// Public
router.get('/branch/:branchId', getTablesByBranch);
router.get('/branch/:branchId/map', getFloorMap);

// Protected (Staff/Admin)
router.use(authenticate);

router.get('/', authorize('admin', 'manager', 'staff'), getAllTables);
router.get('/:id', authorize('admin', 'manager', 'staff'), getTableById);

router.post('/', authorize('admin', 'manager'), validateRequest({ body: createTableSchema }), createTable);
router.put('/:id', authorize('admin', 'manager'), validateRequest({ body: updateTableSchema }), updateTable);
router.delete('/:id', authorize('admin'), deleteTable);

// Table Operations
router.post('/:id/lock', authorize('admin', 'manager', 'staff'), validateRequest({ body: lockTableSchema }), lockTable);
router.post('/:id/unlock', authorize('admin', 'manager', 'staff'), unlockTable);

export default router;

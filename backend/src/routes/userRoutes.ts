import express from 'express';
import { getUsers, getUserById, updateUser, deleteUser } from '../controllers/userController';
import { verifyToken, authorizeRole } from '../middleware/authMiddleware';

const router = express.Router();

// Only admin/manager can manage users
router.get('/', verifyToken, authorizeRole(['admin', 'manager']), getUsers);
router.get('/:id', verifyToken, authorizeRole(['admin', 'manager']), getUserById);
router.put('/:id', verifyToken, authorizeRole(['admin', 'manager']), updateUser);
router.delete('/:id', verifyToken, authorizeRole(['admin']), deleteUser);

export default router;

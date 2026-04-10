import express from 'express';
import { getUsers, getUserById, updateUser, deleteUser } from '../controllers/userController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { updateUserSchema } from '../validators/user.validator';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('admin', 'manager'), getUsers);
router.get('/:id', authorize('admin', 'manager'), getUserById);
router.put('/:id', authorize('admin'), validateRequest({ body: updateUserSchema }), updateUser);
router.delete('/:id', authorize('admin'), deleteUser);

export default router;

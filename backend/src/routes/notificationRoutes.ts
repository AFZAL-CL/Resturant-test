import express from 'express';
import { subscribe, getNotifications, markRead } from '../controllers/notificationController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticate);

router.post('/subscribe', subscribe);
router.get('/', getNotifications);
router.put('/:id/read', markRead);

export default router;

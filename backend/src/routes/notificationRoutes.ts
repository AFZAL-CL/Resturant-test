import express from 'express';
import { subscribe, getNotifications, markRead } from '../controllers/notificationController';
import { verifyToken } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/subscribe', verifyToken, subscribe);
router.get('/', verifyToken, getNotifications);
router.put('/:id/read', verifyToken, markRead);

export default router;

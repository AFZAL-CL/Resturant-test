import express from 'express';
import { toggleFavorite, getFavorites, checkFavorite } from '../controllers/favoriteController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticate);

router.get('/', getFavorites);
router.post('/:menuItemId', toggleFavorite);
router.get('/:menuItemId/check', checkFavorite);

export default router;

import express from 'express';
import { createReview, getReviewsByBranch, moderateReview, getPendingReviews } from '../controllers/reviewController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createReviewSchema, moderateReviewSchema } from '../validators/user.validator';

const router = express.Router();

router.post('/', authenticate, validateRequest({ body: createReviewSchema }), createReview);
router.get('/branch/:branchId', getReviewsByBranch);
router.get('/pending', authenticate, authorize('admin', 'manager'), getPendingReviews);
router.put('/:id/moderate', authenticate, authorize('admin', 'manager'), validateRequest({ body: moderateReviewSchema }), moderateReview);

export default router;

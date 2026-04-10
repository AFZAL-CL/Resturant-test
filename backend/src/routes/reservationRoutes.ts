import express from 'express';
import { createReservation, getReservations, updateReservationStatus } from '../controllers/reservationController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createReservationSchema, updateReservationStatusSchema } from '../validators/reservation.validator';

const router = express.Router();

router.use(authenticate);

router.post('/', validateRequest({ body: createReservationSchema }), createReservation);
router.get('/', authorize('admin', 'manager', 'staff'), getReservations);
router.patch('/:id/status', authorize('admin', 'manager', 'staff'), validateRequest({ body: updateReservationStatusSchema }), updateReservationStatus);

export default router;

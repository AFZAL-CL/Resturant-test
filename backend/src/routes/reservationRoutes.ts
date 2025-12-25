import express from 'express';
import { createReservation, getReservations, updateReservationStatus } from '../controllers/reservationController';
import { verifyToken, authorizeRole } from '../middleware/authMiddleware';
import { checkBranchAccess } from '../middleware/branchMiddleware';

const router = express.Router();

// Public/Customer can create reservation (with auth)
router.post('/', verifyToken, createReservation);

// Staff/Manager can view and update
router.get('/', verifyToken, getReservations); // Add checkBranchAccess if branchId is in query? Middleware usually checks params.
router.put('/:id/status', verifyToken, authorizeRole(['admin', 'manager', 'staff']), updateReservationStatus);

export default router;

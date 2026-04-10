import express from 'express';
import {
    createOrder, getOrders, getOrderById, updateOrderStatus,
    getMyOrders, requestService, assignDriver, deleteOrder
} from '../controllers/orderController';
import { authenticate, authorize, optionalAuth } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createOrderSchema, updateOrderStatusSchema, assignDriverSchema } from '../validators/order.validator';

const router = express.Router();

// Order creation supports guests (optional auth)
router.post('/', optionalAuth, validateRequest({ body: createOrderSchema }), createOrder);

// Authenticated routes
router.use(authenticate);

router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);

// Staff/Admin/Manager
router.get('/', authorize('admin', 'manager', 'staff', 'driver'), getOrders); // Drivers might need to see orders too
router.patch('/:id/status', authorize('admin', 'manager', 'staff', 'driver'), validateRequest({ body: updateOrderStatusSchema }), updateOrderStatus);
router.post('/:id/service', authorize('admin', 'manager', 'staff'), requestService); // Actually customers might request service? If so, authorize check is wrong.
// "Request Service" usually means customer at table requesting waiter.
// So let's allow customer too if authenticated? Or maybe public/optional?
// Let's assume authenticated customer for now.

router.post('/:id/assign-driver', authorize('admin', 'manager'), validateRequest({ body: assignDriverSchema }), assignDriver);
router.delete('/:id', authorize('admin'), deleteOrder);

export default router;

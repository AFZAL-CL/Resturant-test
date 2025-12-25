import express from 'express';
import { createOrder, getOrders, getOrderById, updateOrderStatus, getMyOrders, requestService, assignDriver, deleteOrder } from '../controllers/orderController';
import { verifyToken, authorizeRole, optionalVerifyToken } from '../middleware/authMiddleware';

const router = express.Router();

// Public/Customer can create order (with auth or guest logic)
router.post('/', optionalVerifyToken, createOrder);

// Customer can view their own orders
router.get('/my-orders', verifyToken, getMyOrders);

// Customer can view their own order (need logic for that, or just allow by ID for now)
router.get('/:id', optionalVerifyToken, getOrderById);

// Staff/Manager/Kitchen can view all orders
router.get('/', verifyToken, authorizeRole(['admin', 'manager', 'staff', 'driver']), getOrders);

// Staff/Manager/Kitchen/Driver can update status
router.put('/:id/status', verifyToken, authorizeRole(['admin', 'manager', 'staff', 'driver']), updateOrderStatus);
router.put('/:id/assign-driver', verifyToken, authorizeRole(['admin', 'manager']), assignDriver);
router.post('/:id/service', requestService); // Public or protected? Let's make it public for now as customer might not be logged in (guest)

router.delete('/:id', verifyToken, authorizeRole(['admin']), deleteOrder);

export default router;

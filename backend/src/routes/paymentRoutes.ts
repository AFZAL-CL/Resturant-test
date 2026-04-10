import express from 'express';
import {
    createPaymentOrder, verifyPayment, handleWebhook,
    processRefund, getPaymentByOrder, getPaymentHistory,
} from '../controllers/paymentController';
import { authenticate, authorize } from '../middleware/authMiddleware';

const router = express.Router();

// Public webhook (Razorpay calls this)
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

// Authenticated routes
router.post('/create-order', authenticate, createPaymentOrder);
router.post('/verify', authenticate, verifyPayment);
router.get('/history', authenticate, getPaymentHistory);
router.get('/order/:orderId', authenticate, getPaymentByOrder);
router.post('/refund/:orderId', authenticate, authorize('admin', 'manager'), processRefund);

export default router;

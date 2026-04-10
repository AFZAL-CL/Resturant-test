import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { PaymentService } from '../services/paymentService';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

// ============================================================
// Payment Controller — Razorpay payment management
// ============================================================

// Create Razorpay order for an existing order
export const createPaymentOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { orderId, amount, currency } = req.body;

    const payment = await PaymentService.createPaymentOrder(orderId, amount, currency);

    ApiResponse.created(res, {
        paymentId: payment._id,
        razorpayOrderId: payment.razorpayOrderId,
        amount: payment.amount,
        currency: payment.currency,
    });
});

// Verify payment after client-side completion
export const verifyPayment = asyncHandler(async (req: Request, res: Response) => {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const payment = await PaymentService.verifyPayment(
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
    );

    ApiResponse.success(res, {
        paymentId: payment._id,
        orderId: payment.orderId,
        status: payment.status,
    }, 'Payment verified successfully');
});

// Razorpay webhook handler
export const handleWebhook = asyncHandler(async (req: Request, res: Response) => {
    const signature = req.headers['x-razorpay-signature'] as string;
    await PaymentService.handleWebhook(req.body, signature);
    ApiResponse.message(res, 'Webhook processed');
});

// Process refund
export const processRefund = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { orderId } = req.params;
    const { amount, reason } = req.body;

    const refund = await PaymentService.processRefund(orderId, amount, reason);

    ApiResponse.success(res, refund, 'Refund initiated');
});

// Get payment details for an order
export const getPaymentByOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { orderId } = req.params;
    const payment = await PaymentService.getPaymentByOrder(orderId);

    if (!payment) {
        return ApiResponse.error(res, 404, 'No payment found for this order', 'NOT_FOUND');
    }

    ApiResponse.success(res, payment);
});

// Get payment history
export const getPaymentHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const customerId = req.user?.id;

    const result = await PaymentService.getPaymentHistory(customerId!, page, limit);

    ApiResponse.paginated(res, result.payments, result.total, page, limit);
});

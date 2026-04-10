import Razorpay from 'razorpay';
import crypto from 'crypto';
import config from '../config';
import Payment, { IPayment } from '../models/Payment';
import Order from '../models/Order';
import { ApiError } from '../utils/ApiError';
import logger from '../utils/logger';

// ============================================================
// Payment Service — Razorpay Integration
// ============================================================

let razorpayInstance: any = null;

function getRazorpay() {
    if (!razorpayInstance && config.razorpayKeyId && config.razorpayKeySecret) {
        razorpayInstance = new Razorpay({
            key_id: config.razorpayKeyId,
            key_secret: config.razorpayKeySecret,
        });
    }
    return razorpayInstance;
}

export class PaymentService {

    // Create a Razorpay order
    static async createPaymentOrder(orderId: string, amount: number, currency: string = 'INR'): Promise<IPayment> {
        const razorpay = getRazorpay();
        if (!razorpay) {
            throw ApiError.internal('Payment gateway not configured');
        }

        // Razorpay expects amount in paise
        const amountInPaise = Math.round(amount * 100);

        const razorpayOrder = await razorpay.orders.create({
            amount: amountInPaise,
            currency,
            receipt: `order_${orderId}`,
            notes: {
                orderId,
            },
        });

        const payment = await Payment.create({
            orderId,
            razorpayOrderId: razorpayOrder.id,
            amount,
            currency,
            status: 'created',
        });

        logger.info('Razorpay order created', {
            orderId,
            razorpayOrderId: razorpayOrder.id,
            amount,
        });

        return payment;
    }

    // Verify payment signature (client-side verification)
    static async verifyPayment(
        razorpayOrderId: string,
        razorpayPaymentId: string,
        razorpaySignature: string
    ): Promise<IPayment> {
        // Verify signature
        const body = `${razorpayOrderId}|${razorpayPaymentId}`;
        const expectedSignature = crypto
            .createHmac('sha256', config.razorpayKeySecret)
            .update(body)
            .digest('hex');

        if (expectedSignature !== razorpaySignature) {
            throw ApiError.badRequest('Invalid payment signature');
        }

        // Update payment record
        const payment = await Payment.findOneAndUpdate(
            { razorpayOrderId },
            {
                razorpayPaymentId,
                razorpaySignature,
                status: 'captured',
            },
            { new: true }
        );

        if (!payment) {
            throw ApiError.notFound('Payment record');
        }

        // Update order payment status
        await Order.findByIdAndUpdate(payment.orderId, {
            paymentStatus: 'paid',
            paymentMethod: 'razorpay',
        });

        logger.info('Payment verified', {
            razorpayOrderId,
            razorpayPaymentId,
            orderId: payment.orderId,
        });

        return payment;
    }

    // Handle Razorpay webhook events
    static async handleWebhook(body: any, signature: string): Promise<void> {
        // Verify webhook signature
        const expectedSignature = crypto
            .createHmac('sha256', config.razorpayWebhookSecret)
            .update(JSON.stringify(body))
            .digest('hex');

        if (expectedSignature !== signature) {
            throw ApiError.unauthorized('Invalid webhook signature');
        }

        const event = body.event;
        const payload = body.payload;

        logger.info('Razorpay webhook received', { event });

        switch (event) {
            case 'payment.captured': {
                const razorpayPaymentId = payload.payment.entity.id;
                const razorpayOrderId = payload.payment.entity.order_id;

                await Payment.findOneAndUpdate(
                    { razorpayOrderId },
                    {
                        razorpayPaymentId,
                        status: 'captured',
                        method: payload.payment.entity.method,
                        $push: { webhookEvents: { event, payload: payload.payment.entity, receivedAt: new Date() } },
                    }
                );

                const payment = await Payment.findOne({ razorpayOrderId });
                if (payment) {
                    await Order.findByIdAndUpdate(payment.orderId, {
                        paymentStatus: 'paid',
                        paymentMethod: 'razorpay',
                    });
                }
                break;
            }

            case 'payment.failed': {
                const razorpayOrderId = payload.payment.entity.order_id;

                await Payment.findOneAndUpdate(
                    { razorpayOrderId },
                    {
                        status: 'failed',
                        $push: { webhookEvents: { event, payload: payload.payment.entity, receivedAt: new Date() } },
                    }
                );

                const payment = await Payment.findOne({ razorpayOrderId });
                if (payment) {
                    await Order.findByIdAndUpdate(payment.orderId, {
                        paymentStatus: 'failed',
                    });
                }
                break;
            }

            case 'refund.processed': {
                const refundEntity = payload.refund.entity;
                const razorpayPaymentId = refundEntity.payment_id;

                await Payment.findOneAndUpdate(
                    { razorpayPaymentId },
                    {
                        status: 'refunded',
                        refundId: refundEntity.id,
                        refundAmount: refundEntity.amount / 100, // Convert from paise
                        $push: { webhookEvents: { event, payload: refundEntity, receivedAt: new Date() } },
                    }
                );
                break;
            }

            default:
                logger.info('Unhandled webhook event', { event });
        }
    }

    // Process refund
    static async processRefund(
        orderId: string,
        amount?: number,
        reason?: string
    ): Promise<any> {
        const razorpay = getRazorpay();
        if (!razorpay) {
            throw ApiError.internal('Payment gateway not configured');
        }

        const payment = await Payment.findOne({ orderId, status: 'captured' });
        if (!payment) {
            throw ApiError.notFound('No captured payment found for this order');
        }

        const refundAmount = amount ? Math.round(amount * 100) : Math.round(payment.amount * 100);

        const refund = await razorpay.payments.refund(payment.razorpayPaymentId, {
            amount: refundAmount,
            notes: {
                orderId,
                reason: reason || 'Order cancelled',
            },
        });

        // Update payment record
        payment.status = 'refunded';
        payment.refundId = refund.id;
        payment.refundAmount = refundAmount / 100;
        payment.refundReason = reason;
        await payment.save();

        // Update order
        await Order.findByIdAndUpdate(orderId, {
            paymentStatus: amount && amount < payment.amount ? 'partially_refunded' : 'refunded',
        });

        logger.info('Refund processed', {
            orderId,
            refundId: refund.id,
            amount: refundAmount / 100,
        });

        return refund;
    }

    // Get payment by order
    static async getPaymentByOrder(orderId: string): Promise<IPayment | null> {
        return Payment.findOne({ orderId }).sort({ createdAt: -1 });
    }

    // Get payment history for a user's orders
    static async getPaymentHistory(
        customerId: string,
        page: number = 1,
        limit: number = 20
    ): Promise<{ payments: IPayment[]; total: number }> {
        const orders = await Order.find({ customerId }).select('_id');
        const orderIds = orders.map((o) => o._id);

        const total = await Payment.countDocuments({ orderId: { $in: orderIds } });
        const payments = await Payment.find({ orderId: { $in: orderIds } })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('orderId', 'type status total');

        return { payments, total };
    }
}

export default PaymentService;

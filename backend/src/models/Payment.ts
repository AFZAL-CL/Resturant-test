import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
    orderId: mongoose.Types.ObjectId;
    razorpayOrderId: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    amount: number;
    currency: string;
    status: 'created' | 'authorized' | 'captured' | 'refunded' | 'failed';
    method?: string;
    refundId?: string;
    refundAmount?: number;
    refundReason?: string;
    webhookEvents: {
        event: string;
        payload: any;
        receivedAt: Date;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>({
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    status: {
        type: String,
        enum: ['created', 'authorized', 'captured', 'refunded', 'failed'],
        default: 'created',
    },
    method: { type: String },
    refundId: { type: String },
    refundAmount: { type: Number, min: 0 },
    refundReason: { type: String },
    webhookEvents: [{
        event: { type: String },
        payload: { type: Schema.Types.Mixed },
        receivedAt: { type: Date, default: Date.now },
    }],
}, { timestamps: true });

PaymentSchema.index({ orderId: 1 });
PaymentSchema.index({ razorpayOrderId: 1 });
PaymentSchema.index({ razorpayPaymentId: 1 });

export default mongoose.model<IPayment>('Payment', PaymentSchema);

import mongoose, { Schema, Document } from 'mongoose';

export interface IInvoice extends Document {
    branchId: mongoose.Types.ObjectId;
    orderIds: mongoose.Types.ObjectId[]; // Can combine multiple orders (e.g. merged tables)
    customerId?: mongoose.Types.ObjectId;
    invoiceNumber: string;
    subtotal: number;
    taxBreakdown: {
        name: string; // e.g. "GST", "VAT"
        rate: number;
        amount: number;
    }[];
    totalTax: number;
    discount: number;
    grandTotal: number;
    paymentMethod: 'cash' | 'card' | 'upi' | 'wallet';
    paymentStatus: 'pending' | 'paid' | 'failed';
    transactionId?: string;
    generatedAt: Date;
}

const InvoiceSchema: Schema = new Schema({
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
    orderIds: [{ type: Schema.Types.ObjectId, ref: 'Order', required: true }],
    customerId: { type: Schema.Types.ObjectId, ref: 'User' },
    invoiceNumber: { type: String, required: true, unique: true },
    subtotal: { type: Number, required: true },
    taxBreakdown: [{
        name: String,
        rate: Number,
        amount: Number
    }],
    totalTax: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    paymentMethod: {
        type: String,
        enum: ['cash', 'card', 'upi', 'wallet'],
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending'
    },
    transactionId: String,
    generatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model<IInvoice>('Invoice', InvoiceSchema);

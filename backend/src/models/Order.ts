import mongoose, { Schema, Document } from 'mongoose';

export interface IOrderItem {
    menuItemId: mongoose.Types.ObjectId;
    name: string;
    quantity: number;
    price: number;
    modifiers: {
        groupName: string;
        optionName: string;
        price: number;
    }[];
    totalPrice: number;
    status?: 'pending' | 'preparing' | 'ready' | 'served';
    specialInstructions?: string;
}

export interface IOrder extends Document {
    branchId: mongoose.Types.ObjectId;
    customerId?: mongoose.Types.ObjectId;
    tableId?: mongoose.Types.ObjectId;
    tableNumber?: string;
    type: 'dine-in' | 'takeaway' | 'delivery';
    status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'served' | 'out_for_delivery' | 'delivered' | 'completed' | 'cancelled' | 'bill_requested';
    items: IOrderItem[];
    subtotal: number;
    tax: number;
    deliveryFee: number;
    discount: number;
    total: number;
    tip: number;
    paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
    paymentMethod?: 'cash' | 'card' | 'upi' | 'wallet' | 'razorpay';
    driverId?: mongoose.Types.ObjectId;
    deliveryAddress?: {
        street: string;
        city: string;
        zip: string;
        coordinates?: [number, number];
    };
    rejectedDriverIds?: mongoose.Types.ObjectId[];
    deliveryDetails?: {
        otp: string;
        otpVerified?: boolean;
        proofImage?: string;
        assignedAt?: Date;
        pickedUpAt?: Date;
        deliveredAt?: Date;
    };
    specialInstructions?: string;
    guestInfo?: {
        name: string;
        phone: string;
    };
    // New fields
    cancellationReason?: string;
    cancelledBy?: mongoose.Types.ObjectId;
    couponId?: mongoose.Types.ObjectId;
    couponCode?: string;
    couponDiscount: number;
    loyaltyPointsEarned: number;
    loyaltyPointsRedeemed: number;
    scheduledFor?: Date;
    // Soft delete
    isDeleted: boolean;
    deletedAt?: Date;
    // Service requests
    serviceRequested: boolean;
    serviceType?: 'clean_table' | 'help' | 'bill' | null;
    estimatedCompletionTime?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const OrderSchema: Schema = new Schema({
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User' },
    tableId: { type: Schema.Types.ObjectId, ref: 'Table' },
    tableNumber: { type: String },
    type: {
        type: String,
        enum: ['dine-in', 'takeaway', 'delivery'],
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'served', 'out_for_delivery', 'delivered', 'completed', 'cancelled', 'bill_requested'],
        default: 'pending'
    },
    items: [{
        menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem' },
        name: String,
        quantity: Number,
        price: Number,
        modifiers: [{
            groupName: String,
            optionName: String,
            price: Number
        }],
        totalPrice: Number,
        status: { type: String, default: 'pending' },
        specialInstructions: String,
    }],
    subtotal: { type: Number, required: true },
    tax: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    tip: { type: Number, default: 0 },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
        default: 'pending'
    },
    paymentMethod: { type: String, enum: ['cash', 'card', 'upi', 'wallet', 'razorpay'] },
    driverId: { type: Schema.Types.ObjectId, ref: 'User' },
    deliveryAddress: {
        street: String,
        city: String,
        zip: String,
        coordinates: [Number]
    },
    rejectedDriverIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    deliveryDetails: {
        otp: String,
        otpVerified: { type: Boolean, default: false },
        proofImage: String,
        assignedAt: Date,
        pickedUpAt: Date,
        deliveredAt: Date
    },
    guestInfo: {
        name: String,
        phone: String
    },
    specialInstructions: String,
    cancellationReason: String,
    cancelledBy: { type: Schema.Types.ObjectId, ref: 'User' },
    couponId: { type: Schema.Types.ObjectId, ref: 'Coupon' },
    couponCode: String,
    couponDiscount: { type: Number, default: 0 },
    loyaltyPointsEarned: { type: Number, default: 0 },
    loyaltyPointsRedeemed: { type: Number, default: 0 },
    scheduledFor: { type: Date },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
    serviceRequested: { type: Boolean, default: false },
    serviceType: { type: String, enum: ['clean_table', 'help', 'bill'], default: null },
    estimatedCompletionTime: { type: Date }
}, { timestamps: true });

// Compound indexes for common query patterns
OrderSchema.index({ branchId: 1, status: 1, type: 1 });
OrderSchema.index({ customerId: 1, createdAt: -1 });
OrderSchema.index({ driverId: 1, status: 1 });
OrderSchema.index({ isDeleted: 1, status: 1 });
OrderSchema.index({ scheduledFor: 1 });

export default mongoose.model<IOrder>('Order', OrderSchema);

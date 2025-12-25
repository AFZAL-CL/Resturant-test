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
    status?: 'pending' | 'preparing' | 'ready' | 'served'; // For KDS granularity
}

export interface IOrder extends Document {
    branchId: mongoose.Types.ObjectId;
    customerId?: mongoose.Types.ObjectId; // Optional for guest/walk-in
    tableId?: mongoose.Types.ObjectId; // Optional for takeaway/delivery
    tableNumber?: string;
    type: 'dine-in' | 'takeaway' | 'delivery';
    status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'served' | 'out_for_delivery' | 'delivered' | 'completed' | 'cancelled';
    items: IOrderItem[];
    subtotal: number;
    tax: number;
    deliveryFee: number;
    discount: number;
    total: number;
    paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
    paymentMethod?: 'cash' | 'card' | 'upi' | 'wallet';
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
    createdAt: Date;

    updatedAt: Date;
    estimatedCompletionTime?: Date;
}

const OrderSchema: Schema = new Schema({
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User' },
    tableId: { type: Schema.Types.ObjectId, ref: 'Table' },
    tableNumber: { type: String }, // For simple dine-in tracking without strict ID
    type: {
        type: String,
        enum: ['dine-in', 'takeaway', 'delivery'],
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'served', 'out_for_delivery', 'delivered', 'completed', 'cancelled'],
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
        status: { type: String, default: 'pending' }
    }],
    subtotal: { type: Number, required: true },
    tax: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    paymentMethod: { type: String, enum: ['cash', 'card', 'upi', 'wallet'] },
    driverId: { type: Schema.Types.ObjectId, ref: 'User' }, // Driver is a User with role 'driver'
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
    serviceRequested: { type: Boolean, default: false },
    serviceType: { type: String, enum: ['clean_table', 'help', 'bill'], default: null },
    estimatedCompletionTime: { type: Date }
}, { timestamps: true });

export default mongoose.model<IOrder>('Order', OrderSchema);

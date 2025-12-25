import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    phone: string;
    password?: string; // Optional for guest users or OTP only
    role: 'admin' | 'manager' | 'staff' | 'driver' | 'customer';
    loyaltyPoints: number;
    preferences?: {
        vegetarian?: boolean;
        spicy?: boolean;
        allergies?: string[];
    };
    driverDetails?: {
        vehicleType: string;
        licenseNumber: string;
        isAvailable: boolean;
        currentLocation?: {
            lat: number;
            lng: number;
        };
        earnings: number;
    };
    createdAt: Date;

    updatedAt: Date;
    refreshToken?: string;
}

const UserSchema: Schema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String },
    role: {
        type: String,
        enum: ['admin', 'manager', 'staff', 'driver', 'customer'],
        default: 'customer'
    },
    loyaltyPoints: { type: Number, default: 0 },
    preferences: {
        vegetarian: { type: Boolean, default: false },
        spicy: { type: Boolean, default: false },
        allergies: [{ type: String }]
    },
    driverDetails: {
        vehicleType: String,
        licenseNumber: String,
        isAvailable: { type: Boolean, default: false },
        currentLocation: {
            lat: Number,
            lng: Number
        },
        earnings: { type: Number, default: 0 }
    },
    refreshToken: { type: String }
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);

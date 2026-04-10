import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    phone: string;
    password?: string;
    role: 'admin' | 'manager' | 'staff' | 'driver' | 'customer';
    branchId?: mongoose.Types.ObjectId;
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
    // Auth enhancements
    refreshToken?: string;
    isEmailVerified: boolean;
    emailVerificationToken?: string;
    passwordResetToken?: string;
    passwordResetExpires?: Date;
    // Account security
    failedLoginAttempts: number;
    lockUntil?: Date;
    // Soft delete
    isDeleted: boolean;
    deletedAt?: Date;
    // Notification preferences
    notificationPreferences: {
        orderUpdates: boolean;
        promotions: boolean;
        reservationReminders: boolean;
    };
    // FCM tokens
    fcmTokens: string[];
    createdAt: Date;
    updatedAt: Date;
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
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch' },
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
    refreshToken: { type: String },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String },
    passwordResetToken: { type: String },
    passwordResetExpires: { type: Date },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
    notificationPreferences: {
        orderUpdates: { type: Boolean, default: true },
        promotions: { type: Boolean, default: true },
        reservationReminders: { type: Boolean, default: true },
    },
    fcmTokens: [{ type: String }],
}, { timestamps: true });

UserSchema.index({ role: 1 });
UserSchema.index({ branchId: 1 });
UserSchema.index({ isDeleted: 1 });

export default mongoose.model<IUser>('User', UserSchema);

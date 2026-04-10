import mongoose, { Schema, Document } from 'mongoose';

export interface ICoupon extends Document {
    code: string;
    discountType: 'flat' | 'percentage';
    amount: number;
    minOrderValue: number;
    maxUses: number;         // -1 = unlimited
    usedCount: number;
    perUserLimit: number;
    usedByUsers: { userId: mongoose.Types.ObjectId; usedAt: Date }[];
    validFrom: Date;
    validUntil: Date;
    firstOrderOnly: boolean;
    isActive: boolean;
    applicableCategories: string[];
    applicableItems: mongoose.Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

const CouponSchema = new Schema<ICoupon>({
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discountType: { type: String, enum: ['flat', 'percentage'], required: true },
    amount: { type: Number, required: true, min: 0 },
    minOrderValue: { type: Number, default: 0, min: 0 },
    maxUses: { type: Number, default: -1 },          // -1 = unlimited
    usedCount: { type: Number, default: 0 },
    perUserLimit: { type: Number, default: 1, min: 1 },
    usedByUsers: [{
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        usedAt: { type: Date, default: Date.now },
    }],
    validFrom: { type: Date, required: true },
    validUntil: { type: Date, required: true },
    firstOrderOnly: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    applicableCategories: [{ type: String }],
    applicableItems: [{ type: Schema.Types.ObjectId, ref: 'MenuItem' }],
}, { timestamps: true });

CouponSchema.index({ code: 1 });
CouponSchema.index({ validFrom: 1, validUntil: 1, isActive: 1 });

export default mongoose.model<ICoupon>('Coupon', CouponSchema);

import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
    orderId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    branchId: mongoose.Types.ObjectId;
    rating: number;
    comment: string;
    itemRatings: {
        menuItemId: mongoose.Types.ObjectId;
        rating: number;
        comment?: string;
    }[];
    photos: string[];
    status: 'pending' | 'approved' | 'rejected';
    adminReply?: string;
    moderatedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>({
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', maxlength: 2000 },
    itemRatings: [{
        menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem' },
        rating: { type: Number, min: 1, max: 5 },
        comment: { type: String, maxlength: 500 },
    }],
    photos: [{ type: String }],
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    adminReply: { type: String, maxlength: 1000 },
    moderatedAt: { type: Date },
}, { timestamps: true });

ReviewSchema.index({ branchId: 1, status: 1 });
ReviewSchema.index({ customerId: 1 });
ReviewSchema.index({ orderId: 1 }, { unique: true }); // One review per order

export default mongoose.model<IReview>('Review', ReviewSchema);

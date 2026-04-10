import mongoose, { Schema, Document } from 'mongoose';

export interface IAddress extends Document {
    userId: mongoose.Types.ObjectId;
    label: 'home' | 'work' | 'other';
    street: string;
    city: string;
    state: string;
    zip: string;
    coordinates?: {
        type: string;
        coordinates: [number, number];
    };
    isDefault: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const AddressSchema = new Schema<IAddress>({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    label: { type: String, enum: ['home', 'work', 'other'], default: 'home' },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, default: '' },
    zip: { type: String, default: '' },
    coordinates: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number] },
    },
    isDefault: { type: Boolean, default: false },
}, { timestamps: true });

AddressSchema.index({ userId: 1 });

export default mongoose.model<IAddress>('Address', AddressSchema);

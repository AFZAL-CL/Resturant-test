import mongoose, { Schema, Document } from 'mongoose';

export interface IBranch extends Document {
    name: string;
    subtitle?: string; // Marketing subtitle
    address: string;
    location: {
        type: string;
        coordinates: number[]; // [longitude, latitude]
    };
    phone: string;
    email?: string;
    image?: string; // URL to branch image
    openingHours?: string; // Display string e.g. "DAILY 6PM - 10PM"
    managerId: mongoose.Types.ObjectId;
    deliveryZones: {
        name: string;
        radius: number; // in km
        fee: number;
    }[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const BranchSchema: Schema = new Schema({
    name: { type: String, required: true },
    subtitle: { type: String },
    address: { type: String, required: true },
    location: {
        type: { type: String, default: 'Point' },
        coordinates: { type: [Number], required: true }
    },
    phone: { type: String, required: true },
    email: { type: String },
    image: { type: String },
    openingHours: { type: String },
    managerId: { type: Schema.Types.ObjectId, ref: 'User' },
    deliveryZones: [{
        name: { type: String },
        radius: { type: Number },
        fee: { type: Number }
    }],
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

BranchSchema.index({ location: '2dsphere' });

export default mongoose.model<IBranch>('Branch', BranchSchema);

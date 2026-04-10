import mongoose, { Schema, Document } from 'mongoose';

interface IOperatingHours {
    open: string; // HH:mm
    close: string;
}

export interface IBranch extends Document {
    name: string;
    address: string;
    location: {
        type: string;
        coordinates: number[];
    };
    phone: string;
    managerId: mongoose.Types.ObjectId;
    deliveryZones: {
        name: string;
        radius: number;
        fee: number;
    }[];
    isActive: boolean;
    operatingHours?: {
        monday?: IOperatingHours;
        tuesday?: IOperatingHours;
        wednesday?: IOperatingHours;
        thursday?: IOperatingHours;
        friday?: IOperatingHours;
        saturday?: IOperatingHours;
        sunday?: IOperatingHours;
    };
    holidays: Date[];
    isTemporarilyClosed: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const OperatingHoursSchema = {
    open: String,
    close: String,
};

const BranchSchema: Schema = new Schema({
    name: { type: String, required: true },
    address: { type: String, required: true },
    location: {
        type: { type: String, default: 'Point' },
        coordinates: { type: [Number], required: true }
    },
    phone: { type: String, required: true },
    managerId: { type: Schema.Types.ObjectId, ref: 'User' },
    deliveryZones: [{
        name: { type: String },
        radius: { type: Number },
        fee: { type: Number }
    }],
    isActive: { type: Boolean, default: true },
    operatingHours: {
        monday: OperatingHoursSchema,
        tuesday: OperatingHoursSchema,
        wednesday: OperatingHoursSchema,
        thursday: OperatingHoursSchema,
        friday: OperatingHoursSchema,
        saturday: OperatingHoursSchema,
        sunday: OperatingHoursSchema,
    },
    holidays: [{ type: Date }],
    isTemporarilyClosed: { type: Boolean, default: false },
}, { timestamps: true });

BranchSchema.index({ location: '2dsphere' });

export default mongoose.model<IBranch>('Branch', BranchSchema);

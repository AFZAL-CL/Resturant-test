import mongoose, { Schema, Document } from 'mongoose';

export interface ITable extends Document {
    branchId: mongoose.Types.ObjectId;
    number: string;
    capacity: number;
    shape: 'round' | 'square' | 'rectangle';
    coordinates: { x: number; y: number };
    rotation: number;
    floor: number;
    status: 'available' | 'reserved' | 'occupied' | 'dirty' | 'blocked';
    currentReservationId?: mongoose.Types.ObjectId;
    lockedBy?: string;
    lockExpiresAt?: Date;
    averageTurnTime?: number; // in minutes
}

const TableSchema: Schema = new Schema({
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: false },
    number: { type: String, required: true },
    capacity: { type: Number, required: true },
    shape: { type: String, enum: ['round', 'square', 'rectangle'], default: 'square' },
    coordinates: {
        x: { type: Number, default: 0 },
        y: { type: Number, default: 0 }
    },
    rotation: { type: Number, default: 0 },
    floor: { type: Number, default: 1 },
    status: {
        type: String,
        enum: ['available', 'reserved', 'occupied', 'dirty', 'blocked'],
        default: 'available'
    },
    currentReservationId: { type: Schema.Types.ObjectId, ref: 'Reservation' },
    lockedBy: { type: String },
    lockExpiresAt: { type: Date },
    averageTurnTime: { type: Number },
}, { timestamps: true });

TableSchema.index({ branchId: 1, number: 1 }, { unique: true });
TableSchema.index({ branchId: 1, floor: 1, status: 1 });

export default mongoose.model<ITable>('Table', TableSchema);

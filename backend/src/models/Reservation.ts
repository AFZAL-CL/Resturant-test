import mongoose, { Schema, Document } from 'mongoose';

export interface IReservation extends Document {
    branchId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    tableIds: mongoose.Types.ObjectId[]; // Can reserve multiple tables
    partySize: number;
    startTime: Date;
    endTime: Date;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show' | 'late';
    specialRequests?: string;
    source: 'web' | 'app' | 'phone' | 'walk-in';
    createdAt: Date;
    updatedAt: Date;
}

const ReservationSchema: Schema = new Schema({
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tableIds: [{ type: Schema.Types.ObjectId, ref: 'Table' }],
    partySize: { type: Number, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show', 'late'],
        default: 'pending'
    },
    specialRequests: { type: String },
    source: {
        type: String,
        enum: ['web', 'app', 'phone', 'walk-in'],
        default: 'web'
    }
}, { timestamps: true });

// Index for efficient querying of reservations by time range
ReservationSchema.index({ branchId: 1, startTime: 1, endTime: 1 });

export default mongoose.model<IReservation>('Reservation', ReservationSchema);

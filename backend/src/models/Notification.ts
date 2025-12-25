import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
    userId: mongoose.Types.ObjectId;
    title: string;
    body: string;
    read: boolean;
    data?: any;
    createdAt: Date;
}

const NotificationSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    read: { type: Boolean, default: false },
    data: { type: Schema.Types.Mixed }, // For extra data like orderId, url, etc.
}, { timestamps: true });

export default mongoose.model<INotification>('Notification', NotificationSchema);

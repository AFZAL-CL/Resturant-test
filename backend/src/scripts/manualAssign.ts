
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Order from '../models/Order';

dotenv.config();

const assignDriver = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant-db';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const orderId = '694a95744ed02ed25bbc9d7c';
        const driverId = '694a8b3a7296d8a095df2302';

        const result = await Order.updateOne(
            { _id: orderId },
            { $set: { driverId: driverId } }
        );

        console.log('Update result:', result);
        process.exit(0);
    } catch (error) {
        console.error('Error updating order:', error);
        process.exit(1);
    }
};

assignDriver();

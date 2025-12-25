
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const test = async () => {
    try {
        const mongoUri = 'mongodb://127.0.0.1:27017/restaurant-db';
        await mongoose.connect(mongoUri);
        console.log('Connected to restaurant-db');

        if (mongoose.connection.db) {
            const collections = await mongoose.connection.db.listCollections().toArray();
            console.log('Collections:', collections.map(c => c.name));
        }
        console.log('Created collection');

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

test();

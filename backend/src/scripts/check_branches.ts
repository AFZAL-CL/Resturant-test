import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Branch from '../models/Branch';

dotenv.config();

const checkBranches = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant-db';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const branches = await Branch.find({});
        console.log('Branches found:', branches.length);
        branches.forEach(b => {
            console.log(`Branch: ${b.name}`);
            console.log(`Address: "${b.address}"`);
            console.log(`Full Object:`, JSON.stringify(b, null, 2));
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkBranches();

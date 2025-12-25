import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';

dotenv.config();

const createDriver = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant-db';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const email = 'john@driver.com';
        const existingDriver = await User.findOne({ email });

        if (existingDriver) {
            console.log('Driver John already exists');
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash('password123', 10);
        const driver = await User.create({
            name: 'John Doe',
            email: email,
            password: hashedPassword,
            phone: '9999999999',
            role: 'driver',
            driverDetails: {
                isAvailable: true,
                vehicleType: 'Bike',
                licenseNumber: 'DL-12345',
                earnings: 0
            }
        });

        console.log('Created Driver: john@driver.com / password123');
        process.exit(0);
    } catch (error) {
        console.error('Error creating driver:', error);
        process.exit(1);
    }
};

createDriver();

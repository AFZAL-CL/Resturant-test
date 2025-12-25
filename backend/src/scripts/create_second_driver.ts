
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';

dotenv.config();

const createSecondDriver = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant-db';
        await mongoose.connect(mongoUri);

        const hashedPassword = await bcrypt.hash('password123', 10);

        const driver = await User.create({
            name: 'Mike Driver',
            email: 'mike@driver.com',
            password: hashedPassword,
            phone: '9999999998',
            role: 'driver',
            driverDetails: {
                isAvailable: true,
                vehicleType: 'Scooter',
                licenseNumber: 'DL-MIKE-NEW',
                earnings: 0
            }
        });
        console.log('Created Second Driver: mike@driver.com / password123');
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

createSecondDriver();

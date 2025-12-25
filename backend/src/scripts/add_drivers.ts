
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';

dotenv.config();

const addDrivers = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        // Check if drivers already exist
        const existingDrivers = await User.countDocuments({ role: 'driver' });
        if (existingDrivers > 0) {
            console.log(`Found ${existingDrivers} existing drivers. Skipping creation.`);
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash('driver123', 10);

        const drivers = [
            {
                name: 'Driver John',
                email: 'driver.john@example.com',
                phone: '9876543210',
                password: hashedPassword,
                role: 'driver',
                driverDetails: {
                    vehicleType: 'bike',
                    licenseNumber: 'DL-JOHN-01',
                    isAvailable: true,
                    earnings: 0
                }
            },
            {
                name: 'Driver Jane',
                email: 'driver.jane@example.com',
                phone: '9876543211',
                password: hashedPassword,
                role: 'driver',
                driverDetails: {
                    vehicleType: 'scooter',
                    licenseNumber: 'DL-JANE-02',
                    isAvailable: true,
                    earnings: 0
                }
            },
            {
                name: 'Driver Mike',
                email: 'driver.mike@example.com',
                phone: '9876543212',
                password: hashedPassword,
                role: 'driver',
                driverDetails: {
                    vehicleType: 'bike',
                    licenseNumber: 'DL-MIKE-03',
                    isAvailable: true,
                    earnings: 0
                }
            }
        ];

        await User.insertMany(drivers);
        console.log(`Successfully added ${drivers.length} drivers.`);

        process.exit(0);
    } catch (error) {
        console.error('Error adding drivers:', error);
        process.exit(1);
    }
};

addDrivers();

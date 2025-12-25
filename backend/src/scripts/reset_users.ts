
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import Order from '../models/Order';
import Branch from '../models/Branch';

dotenv.config();

const resetUsers = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant-db';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        // 1. Delete existing Drivers and Staff
        await User.deleteMany({ role: { $in: ['driver', 'staff'] } });
        console.log('Deleted existing drivers and staff');

        // 2. Create New Driver (John)
        const hashedPassword = await bcrypt.hash('password123', 10);

        const driver = await User.create({
            name: 'John Doe',
            email: 'john@driver.com',
            password: hashedPassword,
            phone: '9999999999',
            role: 'driver',
            driverDetails: {
                isAvailable: true,
                vehicleType: 'Bike',
                licenseNumber: 'DL-JOHN-NEW',
                earnings: 0
            }
        });
        console.log('Created Driver: john@driver.com / password123');

        // 3. Create New Staff
        const staff = await User.create({
            name: 'Alice Staff',
            email: 'alice@staff.com',
            password: hashedPassword,
            phone: '8888888888',
            role: 'staff',
            branchId: null // Ideally assign to a branch if one exists
        });
        console.log('Created Staff: alice@staff.com / password123');

        // 4. Create a Test Order for John
        // Find a branch first
        const branch = await Branch.findOne();
        if (branch) {
            const order = await Order.create({
                branchId: branch._id,
                customerId: driver._id, // Self-order for testing or just any ID
                type: 'delivery',
                status: 'out_for_delivery',
                driverId: driver._id,
                subtotal: 500,
                total: 550,
                deliveryFee: 50,
                deliveryAddress: {
                    street: '123 New Start Rd',
                    city: 'Bangalore',
                    zip: '560001'
                },
                items: [],
                deliveryDetails: {
                    otp: '1234',
                    assignedAt: new Date()
                },
                guestInfo: {
                    name: 'New Customer',
                    phone: '7777777777'
                }
            });
            console.log(`Created Test Order for John: ${order._id}`);
        }

        process.exit(0);
    } catch (error) {
        console.error('Error resetting users:', error);
        process.exit(1);
    }
};

resetUsers();

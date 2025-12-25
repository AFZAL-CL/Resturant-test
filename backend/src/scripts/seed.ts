import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import Branch from '../models/Branch';
import Table from '../models/Table';
import MenuItem from '../models/Menu';

dotenv.config();

const seed = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant-db';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Branch.deleteMany({});
        await Table.deleteMany({});
        await MenuItem.deleteMany({});
        console.log('Cleared existing data');

        // 1. Create Admin User
        const hashedPassword = await bcrypt.hash('admin123', 10);
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            password: hashedPassword,
            phone: '1234567890',
            role: 'admin',
        });
        console.log('Created Admin User: admin@example.com / admin123');

        // 2. Create Branch
        const branch = await Branch.create({
            name: 'Downtown Branch',
            address: '123 Main St, City Center',
            phone: '555-0101',
            location: {
                type: 'Point',
                coordinates: [77.5946, 12.9716] // Example coordinates (Bangalore)
            },
            deliveryZones: [
                { name: 'Zone A', radius: 5, fee: 50 },
                { name: 'Zone B', radius: 10, fee: 100 }
            ],
        });
        console.log('Created Branch:', branch.name);

        // 3. Create Tables
        const tables = await Table.insertMany([
            { branchId: branch._id, number: '1', capacity: 2, shape: 'round', status: 'available' },
            { branchId: branch._id, number: '2', capacity: 2, shape: 'round', status: 'available' },
            { branchId: branch._id, number: '3', capacity: 4, shape: 'rectangle', status: 'available' },
            { branchId: branch._id, number: '4', capacity: 4, shape: 'rectangle', status: 'available' },
            { branchId: branch._id, number: '5', capacity: 6, shape: 'rectangle', status: 'available' },
        ]);
        console.log(`Created ${tables.length} Tables`);

        // 4. Create Menu Items
        const menuItems = await MenuItem.insertMany([
            {
                branchId: branch._id,
                name: 'Margherita Pizza',
                description: 'Classic tomato and mozzarella cheese pizza with fresh basil.',
                price: 299,
                category: 'Main Course',
                isAvailable: true,
                isVegetarian: true,
                isSpicy: false,
                image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
            },
            {
                branchId: branch._id,
                name: 'Pepperoni Pizza',
                description: 'Spicy pepperoni slices on a bed of melted cheese and tomato sauce.',
                price: 399,
                category: 'Main Course',
                isAvailable: true,
                isVegetarian: false,
                isSpicy: true,
                image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
            },
            {
                branchId: branch._id,
                name: 'Caesar Salad',
                description: 'Crisp romaine lettuce, croutons, parmesan cheese, and Caesar dressing.',
                price: 199,
                category: 'Starters',
                isAvailable: true,
                isVegetarian: true,
                isSpicy: false,
                image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
            },
            {
                branchId: branch._id,
                name: 'Chocolate Brownie',
                description: 'Rich chocolate brownie served with a scoop of vanilla ice cream.',
                price: 149,
                category: 'Desserts',
                isAvailable: true,
                isVegetarian: true,
                isSpicy: false,
                image: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
            },
            {
                branchId: branch._id,
                name: 'Fresh Lime Soda',
                description: 'Refreshing lime soda with a hint of mint.',
                price: 99,
                category: 'Beverages',
                isAvailable: true,
                isVegetarian: true,
                isSpicy: false,
                image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
            }
        ]);
        console.log(`Created ${menuItems.length} Menu Items`);

        console.log('Seeding completed successfully');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seed();

import request from 'supertest';
import { app } from '../../../app';
import User from '../../../models/User';
import Branch from '../../../models/Branch';
import MenuItem from '../../../models/Menu';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

describe('Order API Integration', () => {
    let token: string;
    let userId: string;
    let branchId: string;
    let menuItemId: string;

    beforeAll(async () => {
        // Create Branch
        const branch = await Branch.create({
            name: 'Integration Branch',
            address: '123 Integ St',
            location: { type: 'Point', coordinates: [0, 0] },
            phone: '9999999999',
            isActive: true
        });
        branchId = branch._id.toString();

        // Create Menu Item
        const menuItem = await MenuItem.create({
            branchId,
            name: 'Integration Burger',
            description: 'Yum',
            price: 150,
            category: 'Main',
            isAvailable: true,
            stock: 50
        });
        menuItemId = menuItem._id.toString();

        // Create User
        const user = await User.create({
            name: 'Integration User',
            email: 'integ@example.com',
            phone: '8888888888',
            password: 'password123',
            role: 'customer'
        });
        userId = user._id.toString();

        // Generate Token (mock login)
        token = jwt.sign(
            { id: userId, role: 'customer' },
            process.env.JWT_SECRET || 'test_secret',
            { expiresIn: '1h' }
        );
    });

    it('POST /api/v1/orders - should create a new order', async () => {
        const orderData = {
            branchId,
            type: 'dine-in',
            items: [{ menuItemId, quantity: 2 }],
            paymentMethod: 'cash'
        };

        const res = await request(app)
            .post('/api/v1/orders')
            .set('Authorization', `Bearer ${token}`)
            .send(orderData);

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.total).toBe(315); // 150*2 + 5% tax (15) = 315
        expect(res.body.data.status).toBe('pending');
    });

    it('GET /api/v1/orders/my-orders - should return user orders', async () => {
        const res = await request(app)
            .get('/api/v1/orders/my-orders')
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.orders).toHaveLength(1);
        expect(res.body.data.orders[0].items[0].menuItemId).toBe(menuItemId);
    });
});

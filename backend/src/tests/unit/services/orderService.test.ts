import OrderService from '../../../services/orderService';
import MenuItem from '../../../models/Menu';
import User from '../../../models/User';
import Branch from '../../../models/Branch';
import mongoose from 'mongoose';

describe('OrderService', () => {
    let menuItemId: string;
    let userId: string;
    let branchId: string;

    beforeAll(async () => {
        // Create Branch
        const branch = await Branch.create({
            name: 'Test Branch',
            address: '123 Test St',
            location: {
                type: 'Point',
                coordinates: [0, 0]
            },
            phone: '1234567890',
            isActive: true
        });
        branchId = branch._id.toString();

        // Create Menu Item
        const menuItem = await MenuItem.create({
            branchId,
            name: 'Test Burger',
            description: 'Delicious',
            price: 100,
            category: 'Main',
            isAvailable: true,
            stock: 10
        });
        menuItemId = menuItem._id.toString();

        // Create User
        const user = await User.create({
            name: 'Test User',
            email: 'test@example.com',
            phone: '1234567890',
            password: 'password123',
            role: 'customer',
            loyaltyPoints: 0
        });
        userId = user._id.toString();
    });

    it('should calculate order pricing correctly', async () => {
        const items = [{ menuItemId, quantity: 2 }];
        const pricing = await OrderService.calculateOrderPricing(items);

        expect(pricing.subtotal).toBe(200);
        expect(pricing.tax).toBe(10); // 5% of 200
        expect(pricing.total).toBe(210);
    });

    it('should create an order successfully', async () => {
        const orderData = {
            branchId,
            customerId: userId,
            type: 'dine-in' as const,
            items: [{ menuItemId, quantity: 1 }],
            paymentMethod: 'cash'
        };

        const order = await OrderService.createOrder(orderData);

        expect(order).toBeDefined();
        expect(order.status).toBe('pending');
        expect(order.total).toBe(105); // 100 + 5 tax
        expect(order.items[0].menuItemId.toString()).toBe(menuItemId);
    });

    it('should deduct stock after order creation', async () => {
        const menuItem = await MenuItem.findById(menuItemId);
        expect(menuItem?.stock).toBe(9); // Started with 10, bought 1 in previous test
    });

    it('should throw error if stock is insufficient', async () => {
        const items = [{ menuItemId, quantity: 100 }]; // Only 9 left
        await expect(OrderService.createOrder({
            branchId,
            customerId: userId,
            type: 'dine-in',
            items,
            paymentMethod: 'cash'
        })).rejects.toThrow('Insufficient stock');
    });
});

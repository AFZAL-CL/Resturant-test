import { Request, Response } from 'express';
import Invoice from '../models/Invoice';
import Order from '../models/Order';
import { AuthRequest } from '../middleware/authMiddleware';

export const createInvoice = async (req: AuthRequest, res: Response) => {
    try {
        const { branchId, orderIds, paymentMethod, discount } = req.body;

        // Fetch orders to calculate totals
        const orders = await Order.find({ _id: { $in: orderIds } });
        if (orders.length !== orderIds.length) {
            return res.status(400).json({ message: 'One or more orders not found.' });
        }

        let subtotal = 0;
        let totalTax = 0;

        // Simple tax calculation logic (can be more complex)
        const TAX_RATE = 0.05; // 5% GST

        orders.forEach(order => {
            subtotal += order.subtotal;
        });

        const taxAmount = subtotal * TAX_RATE;
        totalTax = taxAmount;

        const grandTotal = subtotal + totalTax - (discount || 0);

        const newInvoice = new Invoice({
            branchId,
            orderIds,
            customerId: orders[0].customerId, // Assume same customer for merged orders or just pick first
            invoiceNumber: `INV-${Date.now()}`,
            subtotal,
            taxBreakdown: [{ name: 'GST', rate: TAX_RATE * 100, amount: taxAmount }],
            totalTax,
            discount: discount || 0,
            grandTotal,
            paymentMethod,
            paymentStatus: 'paid' // Assume paid on creation for POS
        });

        await newInvoice.save();

        // Update orders status to completed
        await Order.updateMany({ _id: { $in: orderIds } }, { status: 'completed', paymentStatus: 'paid' });

        res.status(201).json(newInvoice);
    } catch (error) {
        res.status(500).json({ message: 'Error creating invoice', error });
    }
};

export const getInvoices = async (req: Request, res: Response) => {
    try {
        const { branchId } = req.query;
        const invoices = await Invoice.find({ branchId }).sort({ generatedAt: -1 });
        res.json(invoices);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching invoices', error });
    }
};

export const getInvoiceById = async (req: Request, res: Response) => {
    try {
        const invoice = await Invoice.findById(req.params.id).populate('orderIds');
        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching invoice', error });
    }
};

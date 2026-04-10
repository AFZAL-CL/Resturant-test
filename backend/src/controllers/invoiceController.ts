import { Request, Response } from 'express';
import Invoice from '../models/Invoice';
import Order from '../models/Order';
import { AuthRequest } from '../middleware/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export const createInvoice = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { branchId, orderIds, paymentMethod, discount } = req.body;

    const orders = await Order.find({ _id: { $in: orderIds } });
    if (orders.length !== orderIds.length) {
        throw ApiError.badRequest('One or more orders not found.');
    }

    let subtotal = 0;
    const TAX_RATE = 0.05; // 5% GST

    orders.forEach(order => {
        subtotal += order.subtotal;
    });

    const taxAmount = subtotal * TAX_RATE;
    const totalTax = taxAmount;
    const grandTotal = subtotal + totalTax - (discount || 0);

    const newInvoice = new Invoice({
        branchId,
        orderIds,
        customerId: orders[0].customerId,
        invoiceNumber: `INV-${Date.now()}`,
        subtotal,
        taxBreakdown: [{ name: 'GST', rate: TAX_RATE * 100, amount: taxAmount }],
        totalTax,
        discount: discount || 0,
        grandTotal,
        paymentMethod,
        paymentStatus: 'paid'
    });

    await newInvoice.save();

    // Update orders
    await Order.updateMany({ _id: { $in: orderIds } }, { status: 'completed', paymentStatus: 'paid' });

    return ApiResponse.created(res, newInvoice, 'Invoice created successfully');
});

export const getInvoices = asyncHandler(async (req: Request, res: Response) => {
    const { branchId } = req.query;
    const invoices = await Invoice.find({ branchId }).sort({ generatedAt: -1 });
    return ApiResponse.success(res, invoices);
});

export const getInvoiceById = asyncHandler(async (req: Request, res: Response) => {
    const invoice = await Invoice.findById(req.params.id).populate('orderIds');
    if (!invoice) throw ApiError.notFound('Invoice');
    return ApiResponse.success(res, invoice);
});

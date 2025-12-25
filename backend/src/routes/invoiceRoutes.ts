import express from 'express';
import { createInvoice, getInvoices, getInvoiceById } from '../controllers/invoiceController';
import { verifyToken, authorizeRole } from '../middleware/authMiddleware';

const router = express.Router();

// Admin/Manager/Staff can manage invoices
router.post('/', verifyToken, authorizeRole(['admin', 'manager', 'staff']), createInvoice);
router.get('/', verifyToken, authorizeRole(['admin', 'manager', 'staff']), getInvoices);
router.get('/:id', verifyToken, authorizeRole(['admin', 'manager', 'staff']), getInvoiceById);

export default router;

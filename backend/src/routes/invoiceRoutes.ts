import express from 'express';
import { createInvoice, getInvoices, getInvoiceById } from '../controllers/invoiceController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createInvoiceSchema } from '../validators/invoice.validator';

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('admin', 'manager', 'staff'), validateRequest({ body: createInvoiceSchema }), createInvoice);
router.get('/', authorize('admin', 'manager'), getInvoices);
router.get('/:id', authorize('admin', 'manager', 'staff'), getInvoiceById);

export default router;

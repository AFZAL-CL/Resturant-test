import express from 'express';
import { createAddress, getAddresses, updateAddress, deleteAddress, setDefaultAddress } from '../controllers/addressController';
import { authenticate } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createAddressSchema, updateAddressSchema } from '../validators/user.validator';

const router = express.Router();

router.use(authenticate);

router.post('/', validateRequest({ body: createAddressSchema }), createAddress);
router.get('/', getAddresses);
router.put('/:id', validateRequest({ body: updateAddressSchema }), updateAddress);
router.delete('/:id', deleteAddress);
router.put('/:id/default', setDefaultAddress);

export default router;

import { Router } from 'express';
import { getPayments, submitPayment, verifyPayment } from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getPayments);
router.post('/submit', requireRoles('tenant'), submitPayment);
router.patch('/:id/verify', requireRoles('owner', 'superadmin'), verifyPayment);

export default router;

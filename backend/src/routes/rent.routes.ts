import { Router } from 'express';
import { getRentBills, generateRentBill, recordManualRentPayment } from '../controllers/rent.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getRentBills);
router.post('/generate', requireRoles('owner', 'superadmin'), generateRentBill);
router.patch('/:id/pay', requireRoles('owner', 'superadmin'), recordManualRentPayment);

export default router;

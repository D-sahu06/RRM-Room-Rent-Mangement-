import { Router } from 'express';
import { getElectricityBills, recordMeterReading } from '../controllers/electricity.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getElectricityBills);
router.post('/reading', requireRoles('owner', 'superadmin'), recordMeterReading);

export default router;

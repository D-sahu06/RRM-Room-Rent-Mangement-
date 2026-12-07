import { Router } from 'express';
import { getMaintenanceRequests, createMaintenanceRequest, updateMaintenanceStatus } from '../controllers/maintenance.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getMaintenanceRequests);
router.post('/', requireRoles('tenant'), createMaintenanceRequest);
router.patch('/:id/status', requireRoles('owner', 'superadmin'), updateMaintenanceStatus);

export default router;

import { Router } from 'express';
import { getTenants, getTenantById, getMyTenancy, createTenant, vacateTenant } from '../controllers/tenant.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.use(authenticate);

// Tenant personal details
router.get('/me/details', requireRoles('tenant'), getMyTenancy);

// Owner / Superadmin access
router.get('/', requireRoles('owner', 'superadmin'), getTenants);
router.get('/:id', requireRoles('owner', 'superadmin', 'tenant'), getTenantById);
router.post('/', requireRoles('owner', 'superadmin'), createTenant);
router.post('/:id/vacate', requireRoles('owner', 'superadmin'), vacateTenant);

export default router;

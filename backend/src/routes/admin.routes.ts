import { Router } from 'express';
import {
  getOwners,
  createOwner,
  updateOwnerStatus,
  updateOwner,
  deleteOwner,
  getAuditLogs,
  getAdminStats
} from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

// All admin routes require Super Admin privileges
router.use(authenticate);
router.use(requireRoles('superadmin'));

router.get('/owners', getOwners);
router.post('/owners', createOwner);
router.put('/owners/:id', updateOwner);
router.delete('/owners/:id', deleteOwner);
router.patch('/owners/:id/status', updateOwnerStatus);
router.get('/audit', getAuditLogs);
router.get('/stats', getAdminStats);

export default router;

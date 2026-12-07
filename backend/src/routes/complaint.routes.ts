import { Router } from 'express';
import { getComplaints, createComplaint, updateComplaintStatus } from '../controllers/complaint.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getComplaints);
router.post('/', requireRoles('tenant'), createComplaint);
router.patch('/:id/status', requireRoles('owner', 'superadmin'), updateComplaintStatus);

export default router;

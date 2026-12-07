import { Router } from 'express';
import { getDocuments, createDocument, verifyDocument, deleteDocument } from '../controllers/document.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';
import { uploadDocument } from '../utils/upload';

const router = Router();

router.use(authenticate);

router.get('/', getDocuments);
router.post('/', uploadDocument.single('file'), createDocument);
router.delete('/:id', deleteDocument);
router.patch('/:id/verify', requireRoles('owner', 'superadmin'), verifyDocument);

export default router;

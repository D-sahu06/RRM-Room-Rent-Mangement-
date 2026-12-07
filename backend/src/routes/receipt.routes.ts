import { Router } from 'express';
import { getReceipts, getReceiptById } from '../controllers/receipt.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getReceipts);
router.get('/:id', getReceiptById);

export default router;

import { Router } from 'express';
import { getPropertyData, submitEnquiry } from '../controllers/public.controller';

const router = Router();

// Public property & rooms data (no auth required)
router.get('/property-data', getPropertyData);

// Visitor room enquiry (no auth required)
router.post('/enquiry', submitEnquiry);

export default router;

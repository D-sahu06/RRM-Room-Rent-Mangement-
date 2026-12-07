import { Router } from 'express';
import authRoutes from './auth.routes';
import propertyRoutes from './property.routes';
import roomRoutes from './room.routes';
import publicRoutes from './public.routes';
import adminRoutes from './admin.routes';
import tenantRoutes from './tenant.routes';
import rentRoutes from './rent.routes';
import electricityRoutes from './electricity.routes';
import paymentRoutes from './payment.routes';
import receiptRoutes from './receipt.routes';
import complaintRoutes from './complaint.routes';
import maintenanceRoutes from './maintenance.routes';
import documentRoutes from './document.routes';
import notificationRoutes from './notification.routes';

const router = Router();

router.use('/public', publicRoutes);
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/properties', propertyRoutes);
router.use('/rooms', roomRoutes);
router.use('/tenants', tenantRoutes);
router.use('/rent', rentRoutes);
router.use('/electricity', electricityRoutes);
router.use('/payments', paymentRoutes);
router.use('/receipts', receiptRoutes);
router.use('/complaints', complaintRoutes);
router.use('/maintenance', maintenanceRoutes);
router.use('/documents', documentRoutes);
router.use('/notifications', notificationRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;

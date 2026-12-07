import { Router } from 'express';
import {
  getOwnerOverview,
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  uploadPropertyImages,
  deletePropertyImage,
  archiveProperty
} from '../controllers/property.controller';
import { getRooms } from '../controllers/room.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';
import { uploadImages } from '../utils/upload';

const router = Router();

router.use(authenticate);

// Overview
router.get('/overview', requireRoles('owner', 'superadmin'), getOwnerOverview);

// All rooms helper for properties
router.get('/rooms/all', requireRoles('owner', 'superadmin'), getRooms);

// Property CRUD
router.get('/', getProperties);
router.post('/', requireRoles('owner', 'superadmin'), createProperty);
router.get('/:id', getPropertyById);
router.put('/:id', requireRoles('owner', 'superadmin'), updateProperty);
router.delete('/:id', requireRoles('owner', 'superadmin'), archiveProperty);

// Image handling
router.post('/:id/images', requireRoles('owner', 'superadmin'), uploadImages.array('images', 8), uploadPropertyImages);
router.delete('/:id/images', requireRoles('owner', 'superadmin'), deletePropertyImage);

export default router;

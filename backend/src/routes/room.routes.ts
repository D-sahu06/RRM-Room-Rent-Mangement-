import { Router } from 'express';
import {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  updateRoomStatus,
  uploadRoomImages,
  deleteRoom
} from '../controllers/room.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';
import { uploadImages } from '../utils/upload';

const router = Router();

router.use(authenticate);

router.get('/', getRooms);
router.post('/', requireRoles('owner', 'superadmin'), createRoom);
router.get('/:id', getRoomById);
router.put('/:id', requireRoles('owner', 'superadmin'), updateRoom);
router.patch('/:id/status', requireRoles('owner', 'superadmin'), updateRoomStatus);
router.delete('/:id', requireRoles('owner', 'superadmin'), deleteRoom);

// Room images
router.post('/:id/images', requireRoles('owner', 'superadmin'), uploadImages.array('images', 6), uploadRoomImages);

export default router;

import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware';
import { Room } from '../models/Room';
import { Property } from '../models/Property';
import { AuditLog } from '../models/AuditLog';

const roomSchema = z.object({
  propertyId: z.string().min(1, 'Property ID is required'),
  roomNumber: z.string().min(1, 'Room Number is required'),
  floor: z.number().default(0),
  roomType: z.enum(['single', 'double', 'shared', 'other']).default('single'),
  monthlyRent: z.number().min(0, 'Monthly rent must be a positive number'),
  securityDeposit: z.number().min(0).default(0),
  images: z.array(z.string()).optional(),
  description: z.string().optional(),
  amenities: z.array(z.string()).optional(),
  meterType: z.enum(['individual', 'submeter', 'shared', 'none']).default('individual'),
  meterNumber: z.string().optional(),
  electricityRatePerUnit: z.number().min(0).default(8),
  initialMeterReading: z.number().min(0).default(0),
  status: z.enum(['vacant', 'occupied', 'maintenance']).default('vacant')
});

export const createRoom = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const validatedData = roomSchema.parse(req.body);

    // Verify property exists and belongs to the owner
    const property = await Property.findById(validatedData.propertyId);
    if (!property || property.isArchived) {
      res.status(404).json({ success: false, message: 'Specified property does not exist or is archived' });
      return;
    }

    if (req.user.role !== 'superadmin' && property.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied. You do not own this property.' });
      return;
    }

    // Check duplicate room number in the same property
    const cleanRoomNumber = validatedData.roomNumber.trim();
    const existingRoom = await Room.findOne({
      propertyId: property._id,
      roomNumber: { $regex: new RegExp(`^${cleanRoomNumber}$`, 'i') }
    });

    if (existingRoom) {
      res.status(409).json({
        success: false,
        message: `Room "${cleanRoomNumber}" already exists in ${property.name}. Duplicate room numbers are not allowed.`
      });
      return;
    }

    const room = new Room({
      ...validatedData,
      roomNumber: cleanRoomNumber,
      ownerId: property.ownerId,
      currentMeterReading: validatedData.initialMeterReading || 0,
      status: validatedData.status || 'vacant'
    });

    await room.save();

    await AuditLog.create({
      userId: req.user._id,
      role: req.user.role,
      action: 'ROOM_CREATED',
      entity: 'Room',
      recordId: room._id.toString(),
      details: { roomNumber: room.roomNumber, propertyName: property.name, rent: room.monthlyRent },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(201).json({
      success: true,
      message: `Room ${room.roomNumber} created successfully`,
      data: room
    });
  } catch (error) {
    next(error);
  }
};

export const getRooms = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { propertyId, status, floor, search } = req.query;

    const filter: any = {};
    if (req.user.role !== 'superadmin') {
      filter.ownerId = req.user._id;
    }

    if (propertyId) filter.propertyId = propertyId;
    if (status && status !== 'all') filter.status = status;
    if (floor !== undefined && floor !== 'all') filter.floor = Number(floor);
    if (search) {
      filter.roomNumber = { $regex: String(search).trim(), $options: 'i' };
    }

    const rooms = await Room.find(filter)
      .populate('propertyId', 'name address coverImage')
      .populate('currentTenantId', 'fullName mobileNumber email joiningDate')
      .sort({ floor: 1, roomNumber: 1 });

    res.status(200).json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
};

export const getRoomById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const room = await Room.findById(req.params.id)
      .populate('propertyId', 'name address amenities ownerDisplayName ownerContact')
      .populate('currentTenantId', 'fullName mobileNumber email joiningDate emergencyContact');

    if (!room) {
      res.status(404).json({ success: false, message: 'Room not found' });
      return;
    }

    if (req.user.role !== 'superadmin' && room.ownerId.toString() !== req.user._id.toString()) {
      // If tenant, allow viewing if this is their assigned room
      if (req.user.role === 'tenant' && req.user.roomId && req.user.roomId.toString() === room._id.toString()) {
        // Allowed
      } else {
        res.status(403).json({ success: false, message: 'Access denied to this room' });
        return;
      }
    }

    res.status(200).json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

export const updateRoom = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404).json({ success: false, message: 'Room not found' });
      return;
    }

    if (req.user.role !== 'superadmin' && room.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    const {
      roomNumber,
      floor,
      roomType,
      monthlyRent,
      securityDeposit,
      amenities,
      description,
      meterType,
      meterNumber,
      electricityRatePerUnit
    } = req.body;

    if (roomNumber && roomNumber.trim() !== room.roomNumber) {
      const cleanNumber = roomNumber.trim();
      const duplicate = await Room.findOne({
        propertyId: room.propertyId,
        roomNumber: { $regex: new RegExp(`^${cleanNumber}$`, 'i') },
        _id: { $ne: room._id }
      });
      if (duplicate) {
        res.status(409).json({ success: false, message: `Room "${cleanNumber}" already exists in this property.` });
        return;
      }
      room.roomNumber = cleanNumber;
    }

    if (floor !== undefined) room.floor = Number(floor);
    if (roomType) room.roomType = roomType;
    if (monthlyRent !== undefined) room.monthlyRent = Number(monthlyRent);
    if (securityDeposit !== undefined) room.securityDeposit = Number(securityDeposit);
    if (amenities) room.amenities = amenities;
    if (description !== undefined) room.description = description;
    if (meterType) room.meterType = meterType;
    if (meterNumber !== undefined) room.meterNumber = meterNumber;
    if (electricityRatePerUnit !== undefined) room.electricityRatePerUnit = Number(electricityRatePerUnit);

    await room.save();

    await AuditLog.create({
      userId: req.user._id,
      role: req.user.role,
      action: 'ROOM_UPDATED',
      entity: 'Room',
      recordId: room._id.toString(),
      details: { roomNumber: room.roomNumber },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: `Room ${room.roomNumber} updated successfully`,
      data: room
    });
  } catch (error) {
    next(error);
  }
};

export const updateRoomStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { status } = req.body;
    if (!status || !['vacant', 'maintenance'].includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Invalid status. Status can only be toggled between "vacant" and "maintenance". Occupied status requires tenant allotment.'
      });
      return;
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404).json({ success: false, message: 'Room not found' });
      return;
    }

    if (req.user.role !== 'superadmin' && room.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    if (room.status === 'occupied') {
      res.status(400).json({
        success: false,
        message: 'Cannot manually change status of an occupied room. You must vacate the tenant through the tenant vacating workflow first.'
      });
      return;
    }

    room.status = status;
    await room.save();

    await AuditLog.create({
      userId: req.user._id,
      role: req.user.role,
      action: 'ROOM_STATUS_CHANGED',
      entity: 'Room',
      recordId: room._id.toString(),
      details: { roomNumber: room.roomNumber, newStatus: status },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: `Room ${room.roomNumber} marked as ${status}`,
      data: room
    });
  } catch (error) {
    next(error);
  }
};

export const uploadRoomImages = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404).json({ success: false, message: 'Room not found' });
      return;
    }

    if (req.user.role !== 'superadmin' && room.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      res.status(400).json({ success: false, message: 'No image files uploaded' });
      return;
    }

    const relativePaths = files.map(f => `/uploads/public/rooms/${f.filename}`);
    room.images.push(...relativePaths);
    await room.save();

    res.status(200).json({
      success: true,
      message: `${files.length} images added to Room ${room.roomNumber}`,
      data: room.images
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRoom = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404).json({ success: false, message: 'Room not found' });
      return;
    }

    if (req.user.role !== 'superadmin' && room.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    if (room.status === 'occupied') {
      res.status(400).json({
        success: false,
        message: 'Cannot delete an occupied room. Vacate the tenant first.'
      });
      return;
    }

    await Room.findByIdAndDelete(room._id);

    await AuditLog.create({
      userId: req.user._id,
      role: req.user.role,
      action: 'ROOM_DELETED',
      entity: 'Room',
      recordId: room._id.toString(),
      details: { roomNumber: room.roomNumber },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: `Room ${room.roomNumber} deleted successfully`
    });
  } catch (error) {
    next(error);
  }
};

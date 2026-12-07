import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware';
import { Property, IProperty } from '../models/Property';
import { Room } from '../models/Room';
import { RentBill } from '../models/RentBill';
import { Payment } from '../models/Payment';
import { Complaint } from '../models/Complaint';
import { MaintenanceRequest } from '../models/MaintenanceRequest';
import { AuditLog } from '../models/AuditLog';

export const getOwnerOverview = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const ownerFilter = req.user.role === 'superadmin' ? {} : { ownerId: req.user._id };

    // Properties
    const properties = await Property.find({ ...ownerFilter, isArchived: false });
    const propertyIds = properties.map(p => p._id);

    // Rooms
    const rooms = await Room.find({ propertyId: { $in: propertyIds } });
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const vacantRooms = rooms.filter(r => r.status === 'vacant').length;
    const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;

    // Monthly expected rent
    const expectedMonthlyRent = rooms
      .filter(r => r.status === 'occupied')
      .reduce((sum, r) => sum + (r.monthlyRent || 0), 0);

    // Current month identifier
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    // Rent bills for this month
    const rentBills = await RentBill.find({
      propertyId: { $in: propertyIds },
      billingMonth: currentMonth
    });

    const rentCollected = rentBills.reduce((sum, b) => sum + (b.amountPaid || 0), 0);
    const pendingDues = rentBills.reduce((sum, b) => sum + (b.remainingBalance || 0), 0);

    // Pending payment verification count
    const pendingVerificationsCount = await Payment.countDocuments({
      propertyId: { $in: propertyIds },
      status: { $in: ['payment_submitted', 'pending_verification'] }
    });

    // Active complaints count
    const openComplaintsCount = await Complaint.countDocuments({
      propertyId: { $in: propertyIds },
      status: { $in: ['submitted', 'under_review', 'in_progress'] }
    });

    // Active maintenance requests
    const openMaintenanceCount = await MaintenanceRequest.countDocuments({
      propertyId: { $in: propertyIds },
      status: { $in: ['submitted', 'pending', 'in_progress'] }
    });

    // Recent payments
    const recentPayments = await Payment.find({ propertyId: { $in: propertyIds } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('tenantId', 'fullName mobileNumber')
      .populate('roomId', 'roomNumber');

    res.status(200).json({
      success: true,
      data: {
        totalProperties: properties.length,
        totalRooms,
        occupiedRooms,
        vacantRooms,
        maintenanceRooms,
        expectedMonthlyRent,
        rentCollected,
        pendingDues,
        pendingVerificationsCount,
        openComplaintsCount,
        openMaintenanceCount,
        properties,
        recentPayments
      }
    });
  } catch (error) {
    next(error);
  }
};


const propertySchema = z.object({
  name: z.string().min(2, 'Property name must be at least 2 characters'),
  propertyType: z.enum(['house', 'apartment', 'building', 'hostel', 'other']).default('house'),
  coverImage: z.string().optional(),
  images: z.array(z.string()).optional(),
  address: z.object({
    building: z.string().min(1, 'Building name / number is required'),
    locality: z.string().min(1, 'Locality is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    pinCode: z.string().min(4, 'Valid PIN code is required')
  }),
  description: z.string().optional(),
  totalFloors: z.number().min(1).default(1),
  amenities: z.array(z.string()).optional(),
  ownerDisplayName: z.string().optional(),
  ownerContact: z.string().optional(),
  managerName: z.string().optional(),
  managerContact: z.string().optional()
});

export const createProperty = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const validatedData = propertySchema.parse(req.body);

    const property = new Property({
      ...validatedData,
      ownerId: req.user._id,
      ownerDisplayName: validatedData.ownerDisplayName || req.user.name,
      ownerContact: validatedData.ownerContact || req.user.phone
    });

    await property.save();

    await AuditLog.create({
      userId: req.user._id,
      role: req.user.role,
      action: 'PROPERTY_CREATED',
      entity: 'Property',
      recordId: property._id.toString(),
      details: { propertyName: property.name },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: property
    });
  } catch (error) {
    next(error);
  }
};

export const getProperties = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const filter = req.user.role === 'superadmin' ? { isArchived: false } : { ownerId: req.user._id, isArchived: false };
    const properties = await Property.find(filter).sort({ createdAt: -1 });

    // Enrich each property with room statistics
    const enriched = await Promise.all(
      properties.map(async (p) => {
        const rooms = await Room.find({ propertyId: p._id });
        const totalRooms = rooms.length;
        const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
        const vacantRooms = rooms.filter(r => r.status === 'vacant').length;
        const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;
        const expectedRent = rooms.filter(r => r.status === 'occupied').reduce((sum, r) => sum + r.monthlyRent, 0);

        return {
          ...p.toObject(),
          stats: {
            totalRooms,
            occupiedRooms,
            vacantRooms,
            maintenanceRooms,
            expectedRent
          }
        };
      })
    );

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

export const getPropertyById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const property = await Property.findById(req.params.id);
    if (!property || property.isArchived) {
      res.status(404).json({ success: false, message: 'Property not found' });
      return;
    }

    // Strict Owner data isolation check
    if (req.user.role !== 'superadmin' && property.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied to this property' });
      return;
    }

    const rooms = await Room.find({ propertyId: property._id })
      .populate('currentTenantId', 'fullName mobileNumber email joiningDate')
      .sort({ roomNumber: 1 });

    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const vacantRooms = rooms.filter(r => r.status === 'vacant').length;
    const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;
    const expectedRent = rooms.filter(r => r.status === 'occupied').reduce((sum, r) => sum + r.monthlyRent, 0);

    res.status(200).json({
      success: true,
      data: {
        property,
        rooms,
        stats: {
          totalRooms,
          occupiedRooms,
          vacantRooms,
          maintenanceRooms,
          expectedRent
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateProperty = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const property = await Property.findById(req.params.id);
    if (!property || property.isArchived) {
      res.status(404).json({ success: false, message: 'Property not found' });
      return;
    }

    // Strict Owner data isolation check
    if (req.user.role !== 'superadmin' && property.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied. You can only update your own property.' });
      return;
    }

    const validatedData = propertySchema.partial().parse(req.body);
    Object.assign(property, validatedData);
    await property.save();

    await AuditLog.create({
      userId: req.user._id,
      role: req.user.role,
      action: 'PROPERTY_UPDATED',
      entity: 'Property',
      recordId: property._id.toString(),
      details: { updatedFields: Object.keys(validatedData) },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: 'Property updated successfully',
      data: property
    });
  } catch (error) {
    next(error);
  }
};

export const uploadPropertyImages = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const property = await Property.findById(req.params.id);
    if (!property || property.isArchived) {
      res.status(404).json({ success: false, message: 'Property not found' });
      return;
    }

    if (req.user.role !== 'superadmin' && property.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      res.status(400).json({ success: false, message: 'No image files uploaded' });
      return;
    }

    const relativePaths = files.map(f => `/uploads/public/properties/${f.filename}`);
    property.images.push(...relativePaths);

    // If no cover image exists, use the first image
    if (!property.coverImage && relativePaths.length > 0) {
      property.coverImage = relativePaths[0];
    }

    await property.save();

    res.status(200).json({
      success: true,
      message: `${files.length} images uploaded successfully`,
      data: {
        coverImage: property.coverImage,
        images: property.images
      }
    });
  } catch (error) {
    next(error);
  }
};

export const deletePropertyImage = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const property = await Property.findById(req.params.id);
    if (!property || property.isArchived) {
      res.status(404).json({ success: false, message: 'Property not found' });
      return;
    }

    if (req.user.role !== 'superadmin' && property.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    const { imageUrl } = req.body;
    if (!imageUrl) {
      res.status(400).json({ success: false, message: 'Image URL is required' });
      return;
    }

    property.images = property.images.filter(img => img !== imageUrl);
    if (property.coverImage === imageUrl) {
      property.coverImage = property.images[0] || '';
    }

    await property.save();

    res.status(200).json({
      success: true,
      message: 'Image removed successfully',
      data: { images: property.images, coverImage: property.coverImage }
    });
  } catch (error) {
    next(error);
  }
};

export const archiveProperty = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      res.status(404).json({ success: false, message: 'Property not found' });
      return;
    }

    if (req.user.role !== 'superadmin' && property.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    // Check if property has occupied rooms
    const occupiedCount = await Room.countDocuments({ propertyId: property._id, status: 'occupied' });
    if (occupiedCount > 0) {
      res.status(400).json({
        success: false,
        message: `Cannot archive property with ${occupiedCount} active occupied room(s). Please vacate all tenants first.`
      });
      return;
    }

    property.isArchived = true;
    await property.save();

    await AuditLog.create({
      userId: req.user._id,
      role: req.user.role,
      action: 'PROPERTY_ARCHIVED',
      entity: 'Property',
      recordId: property._id.toString(),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({ success: true, message: 'Property archived safely' });
  } catch (error) {
    next(error);
  }
};

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { User } from '../models/User';
import { Property } from '../models/Property';
import { Room } from '../models/Room';
import { Tenant } from '../models/Tenant';
import { RentBill } from '../models/RentBill';
import { ElectricityBill } from '../models/ElectricityBill';
import { Payment } from '../models/Payment';
import { Receipt } from '../models/Receipt';
import { DocumentModel } from '../models/Document';
import { Complaint } from '../models/Complaint';
import { MaintenanceRequest } from '../models/MaintenanceRequest';
import { Notification } from '../models/Notification';
import { AuditLog } from '../models/AuditLog';
import { AuthRequest } from '../middleware/auth.middleware';

const createOwnerSchema = z.object({
  name: z.string().min(2, 'Full name must be at least 2 characters').trim(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').trim(),
  username: z.string().min(3, 'Username must be at least 3 characters').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  status: z.enum(['active', 'inactive']).default('active'),
  address: z.string().optional(),
  upiId: z.string().optional()
});

const updateStatusSchema = z.object({
  status: z.enum(['active', 'inactive', 'suspended', 'removed'])
});

export const getOwners = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const owners = await User.find({ role: 'owner' })
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    // Attach property and room summary for each owner
    const ownersWithStats = await Promise.all(
      owners.map(async (owner) => {
        const properties = await Property.find({ ownerId: owner._id, isArchived: false }).lean();
        const propertyIds = properties.map((p) => p._id);
        const roomCount = await Room.countDocuments({ propertyId: { $in: propertyIds } });
        const occupiedRoomCount = await Room.countDocuments({
          propertyId: { $in: propertyIds },
          status: 'occupied'
        });

        return {
          ...owner,
          id: owner._id,
          propertiesCount: properties.length,
          properties: properties.map((p) => ({ id: p._id, name: p.name, city: p.address?.city })),
          totalRooms: roomCount,
          occupiedRooms: occupiedRoomCount
        };
      })
    );

    res.status(200).json({
      success: true,
      data: ownersWithStats
    });
  } catch (error) {
    next(error);
  }
};

export const createOwner = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validated = createOwnerSchema.parse(req.body);

    const cleanPhone = validated.phone.trim();
    const cleanEmail = validated.email ? validated.email.trim().toLowerCase() : undefined;
    const cleanUsername = validated.username ? validated.username.trim().toLowerCase() : undefined;

    // Check phone uniqueness
    const existingPhone = await User.findOne({ phone: cleanPhone });
    if (existingPhone) {
      res.status(400).json({
        success: false,
        message: 'A user with this mobile number already exists.'
      });
      return;
    }

    // Check email uniqueness if provided
    if (cleanEmail) {
      const existingEmail = await User.findOne({ email: cleanEmail });
      if (existingEmail) {
        res.status(400).json({
          success: false,
          message: 'A user with this email address already exists.'
        });
        return;
      }
    }

    // Check username uniqueness if provided
    if (cleanUsername) {
      const existingUsername = await User.findOne({ username: cleanUsername });
      if (existingUsername) {
        res.status(400).json({
          success: false,
          message: 'This username is already taken. Please choose another username.'
        });
        return;
      }
    }

    // Strictly enforce role as 'owner' on server - never trust client input
    const owner = new User({
      name: validated.name,
      email: cleanEmail,
      phone: cleanPhone,
      username: cleanUsername,
      password: validated.password,
      role: 'owner', // Immutable role enforcement
      status: validated.status || 'active',
      ownerProfile: {
        address: validated.address?.trim() || '',
        upiId: validated.upiId?.trim() || ''
      }
    });

    await owner.save();

    // Log to AuditLog
    await AuditLog.create({
      userId: req.user?._id,
      role: req.user?.role || 'superadmin',
      action: 'CREATE_OWNER',
      entity: 'User',
      recordId: owner._id.toString(),
      details: {
        createdOwnerName: owner.name,
        createdOwnerPhone: owner.phone,
        createdOwnerUsername: owner.username,
        status: owner.status
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(201).json({
      success: true,
      message: 'Property Owner account created successfully.',
      owner: {
        id: owner._id,
        name: owner.name,
        email: owner.email,
        phone: owner.phone,
        username: owner.username,
        role: owner.role,
        status: owner.status,
        ownerProfile: owner.ownerProfile,
        createdAt: owner.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateOwnerStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = updateStatusSchema.parse(req.body);

    const owner = await User.findOne({ _id: id, role: 'owner' });
    if (!owner) {
      res.status(404).json({ success: false, message: 'Owner not found.' });
      return;
    }

    owner.status = status;
    // Invalidate sessions immediately if deactivated or suspended
    if (status !== 'active') {
      owner.tokenVersion += 1;
    }
    await owner.save();

    await AuditLog.create({
      userId: req.user?._id,
      role: req.user?.role || 'superadmin',
      action: 'UPDATE_OWNER_STATUS',
      entity: 'User',
      recordId: owner._id.toString(),
      details: { newStatus: status },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: `Owner account status updated to ${status}.`,
      owner: {
        id: owner._id,
        name: owner.name,
        status: owner.status
      }
    });
  } catch (error) {
    next(error);
  }
};

const updateOwnerSchema = z.object({
  name: z.string().min(2, 'Full name must be at least 2 characters').trim().optional(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').trim().optional(),
  username: z.string().min(3, 'Username must be at least 3 characters').optional().or(z.literal('')),
  status: z.enum(['active', 'inactive', 'suspended', 'removed']).optional(),
  address: z.string().optional(),
  upiId: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal(''))
});

export const updateOwner = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const validated = updateOwnerSchema.parse(req.body);

    const owner = await User.findOne({ _id: id, role: 'owner' });
    if (!owner) {
      res.status(404).json({ success: false, message: 'Property Owner not found.' });
      return;
    }

    if (validated.phone) {
      const cleanPhone = validated.phone.trim();
      if (cleanPhone !== owner.phone) {
        const existingPhone = await User.findOne({ phone: cleanPhone, _id: { $ne: owner._id } });
        if (existingPhone) {
          res.status(400).json({ success: false, message: 'A user with this mobile number already exists.' });
          return;
        }
        owner.phone = cleanPhone;
      }
    }

    if (validated.email !== undefined) {
      const cleanEmail = validated.email ? validated.email.trim().toLowerCase() : undefined;
      if (cleanEmail && cleanEmail !== owner.email) {
        const existingEmail = await User.findOne({ email: cleanEmail, _id: { $ne: owner._id } });
        if (existingEmail) {
          res.status(400).json({ success: false, message: 'A user with this email address already exists.' });
          return;
        }
      }
      owner.email = cleanEmail;
    }

    if (validated.username !== undefined) {
      const cleanUsername = validated.username ? validated.username.trim().toLowerCase() : undefined;
      if (cleanUsername && cleanUsername !== owner.username) {
        const existingUsername = await User.findOne({ username: cleanUsername, _id: { $ne: owner._id } });
        if (existingUsername) {
          res.status(400).json({ success: false, message: 'This username is already taken.' });
          return;
        }
      }
      owner.username = cleanUsername;
    }

    if (validated.name) owner.name = validated.name.trim();
    if (validated.status) {
      owner.status = validated.status;
      if (validated.status !== 'active') owner.tokenVersion += 1;
    }

    owner.ownerProfile = {
      ...owner.ownerProfile,
      address: validated.address !== undefined ? validated.address.trim() : owner.ownerProfile?.address,
      upiId: validated.upiId !== undefined ? validated.upiId.trim() : owner.ownerProfile?.upiId
    };

    if (validated.password && validated.password.trim().length >= 6) {
      owner.password = validated.password.trim();
      owner.tokenVersion += 1;
    }

    await owner.save();

    // Also sync property owner display info if name or phone changed
    if (validated.name || validated.phone) {
      await Property.updateMany(
        { ownerId: owner._id },
        {
          $set: {
            ownerDisplayName: owner.name,
            ownerContact: owner.phone
          }
        }
      );
    }

    await AuditLog.create({
      userId: req.user?._id,
      role: req.user?.role || 'superadmin',
      action: 'UPDATE_OWNER',
      entity: 'User',
      recordId: owner._id.toString(),
      details: {
        updatedFields: Object.keys(validated),
        name: owner.name,
        phone: owner.phone,
        status: owner.status
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: 'Property Owner updated successfully.',
      owner: {
        id: owner._id,
        name: owner.name,
        email: owner.email,
        phone: owner.phone,
        username: owner.username,
        status: owner.status,
        ownerProfile: owner.ownerProfile
      }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteOwner = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const owner = await User.findOne({ _id: id, role: 'owner' });

    if (!owner) {
      res.status(404).json({ success: false, message: 'Property Owner not found.' });
      return;
    }

    const ownerId = owner._id;

    // Find all tenants under this owner to clean up their user accounts
    const tenants = await Tenant.find({ ownerId });
    const tenantUserIds = tenants.map((t) => t.userId);

    // Delete all cascading records permanently
    await Promise.all([
      Payment.deleteMany({ ownerId }),
      Receipt.deleteMany({ ownerId }),
      RentBill.deleteMany({ ownerId }),
      ElectricityBill.deleteMany({ ownerId }),
      DocumentModel.deleteMany({ ownerId }),
      Complaint.deleteMany({ ownerId }),
      MaintenanceRequest.deleteMany({ ownerId }),
      Notification.deleteMany({ $or: [{ userId: ownerId }, { senderId: ownerId }] }),
      Room.deleteMany({ ownerId }),
      Property.deleteMany({ ownerId }),
      Tenant.deleteMany({ ownerId }),
      User.deleteMany({ _id: { $in: tenantUserIds } }),
      User.findByIdAndDelete(ownerId)
    ]);

    await AuditLog.create({
      userId: req.user?._id,
      role: req.user?.role || 'superadmin',
      action: 'DELETE_OWNER_PERMANENTLY',
      entity: 'User',
      recordId: ownerId.toString(),
      details: {
        deletedOwnerName: owner.name,
        deletedOwnerPhone: owner.phone,
        tenantsRemoved: tenantUserIds.length
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: `Landlord "${owner.name}" and all associated properties, rooms, and records have been permanently removed.`
    });
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};

export const getAdminStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [
      totalOwners,
      totalProperties,
      totalRooms,
      occupiedRooms,
      vacantRooms,
      totalTenants,
      payments
    ] = await Promise.all([
      User.countDocuments({ role: 'owner' }),
      Property.countDocuments({ isArchived: false }),
      Room.countDocuments(),
      Room.countDocuments({ status: 'occupied' }),
      Room.countDocuments({ status: 'vacant' }),
      Tenant.countDocuments({ status: 'active' }),
      Payment.find({ status: 'verified' }).select('amount')
    ]);

    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

    res.status(200).json({
      success: true,
      data: {
        totalOwners,
        totalProperties,
        totalRooms,
        occupiedRooms,
        vacantRooms,
        totalTenants,
        totalRevenue
      }
    });
  } catch (error) {
    next(error);
  }
};


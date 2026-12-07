import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import { Tenant, ITenant } from '../models/Tenant';
import { User } from '../models/User';
import { Room } from '../models/Room';
import { Property } from '../models/Property';
import { AuditLog } from '../models/AuditLog';
import { AuthRequest } from '../middleware/auth.middleware';

const createTenantSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').trim(),
  mobileNumber: z.string().min(10, 'Valid 10-digit mobile is required').trim(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  propertyId: z.string().min(1, 'Property is required'),
  roomId: z.string().min(1, 'Room is required'),
  monthlyRent: z.number().min(0, 'Monthly rent must be >= 0'),
  securityDeposit: z.number().min(0).default(0),
  electricityRate: z.number().min(0).default(9),
  rentDueDay: z.number().min(1).max(28).default(1),
  initialMeterReading: z.number().min(0).optional(),
  permanentAddress: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  emergencyContact: z.object({
    name: z.string().optional(),
    phone: z.string().optional()
  }).optional(),
  idProofType: z.enum(['aadhaar', 'pan', 'voter_id', 'passport', 'driving_license', 'other']).default('aadhaar'),
  idProofNumber: z.string().optional()
});

export const getTenants = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const role = req.user?.role;
    let query: any = {};

    if (role === 'owner') {
      query.ownerId = req.user?._id;
    }

    const tenants = await Tenant.find(query)
      .populate('propertyId', 'name address')
      .populate('roomId', 'roomNumber floor roomType monthlyRent meterNumber electricityRatePerUnit')
      .populate('userId', 'name email phone username status avatar')
      .sort({ createdAt: -1 })
      .lean();

    // Map status field to match occupancyStatus for frontend compatibility
    const formattedTenants = tenants.map((t) => ({
      ...t,
      status: t.occupancyStatus || 'active'
    }));

    res.status(200).json({ success: true, data: formattedTenants });
  } catch (error) {
    next(error);
  }
};

export const getTenantById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const tenant = await Tenant.findById(id)
      .populate('propertyId', 'name address coverImage ownerDisplayName ownerContact')
      .populate('roomId', 'roomNumber floor roomType monthlyRent meterNumber electricityRatePerUnit')
      .populate('userId', 'name email phone username status avatar');

    if (!tenant) {
      res.status(404).json({ success: false, message: 'Tenant not found' });
      return;
    }

    res.status(200).json({ success: true, data: tenant });
  } catch (error) {
    next(error);
  }
};

export const getMyTenancy = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (req.user?.role !== 'tenant') {
      res.status(403).json({ success: false, message: 'Only tenant accounts can access personal tenancy' });
      return;
    }

    const tenant = await Tenant.findOne({ userId: req.user._id })
      .populate('propertyId', 'name address coverImage images ownerDisplayName ownerContact amenities description')
      .populate('roomId', 'roomNumber floor roomType monthlyRent securityDeposit meterNumber electricityRatePerUnit amenities description')
      .populate('ownerId', 'name email phone ownerProfile');

    if (!tenant) {
      res.status(404).json({ success: false, message: 'No tenancy record found for this account' });
      return;
    }

    res.status(200).json({ success: true, data: tenant });
  } catch (error) {
    next(error);
  }
};

export const createTenant = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validated = createTenantSchema.parse(req.body);

    const property = await Property.findById(validated.propertyId);
    if (!property) {
      res.status(404).json({ success: false, message: 'Property not found' });
      return;
    }

    // Owner authorization
    if (req.user?.role === 'owner' && property.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'You are not authorized to allot rooms in this property' });
      return;
    }

    const room = await Room.findById(validated.roomId);
    if (!room) {
      res.status(404).json({ success: false, message: 'Room not found' });
      return;
    }

    if (room.status === 'occupied') {
      res.status(400).json({ success: false, message: 'Room is already occupied by another tenant' });
      return;
    }

    // Check if phone or email is already registered
    const cleanPhone = validated.mobileNumber.trim();
    const cleanEmail = validated.email ? validated.email.trim().toLowerCase() : undefined;

    let user = await User.findOne({ phone: cleanPhone });
    if (user) {
      res.status(400).json({ success: false, message: 'A user with this mobile number already exists' });
      return;
    }

    if (cleanEmail) {
      const emailExists = await User.findOne({ email: cleanEmail });
      if (emailExists) {
        res.status(400).json({ success: false, message: 'A user with this email address already exists' });
        return;
      }
    }

    // Generate username from mobile
    const username = `tenant_${cleanPhone.slice(-6)}`;

    const emName = validated.emergencyContact?.name || validated.emergencyContactName;
    const emPhone = validated.emergencyContact?.phone || validated.emergencyContactPhone;

    // Create User with role 'tenant'
    user = new User({
      name: validated.fullName,
      phone: cleanPhone,
      email: cleanEmail,
      username,
      password: validated.password,
      role: 'tenant',
      status: 'active',
      tenantProfile: {
        permanentAddress: validated.permanentAddress,
        emergencyContactName: emName,
        emergencyContactPhone: emPhone
      }
    });
    await user.save();

    // Create Tenant Record
    const tenant = new Tenant({
      userId: user._id,
      ownerId: property.ownerId,
      propertyId: property._id,
      roomId: room._id,
      fullName: validated.fullName,
      mobileNumber: cleanPhone,
      email: cleanEmail,
      permanentAddress: validated.permanentAddress,
      emergencyContact: {
        name: emName,
        phone: emPhone
      },
      idProofType: validated.idProofType,
      idProofNumber: validated.idProofNumber,
      monthlyRent: validated.monthlyRent,
      securityDeposit: validated.securityDeposit,
      depositBalance: validated.securityDeposit,
      electricityRate: validated.electricityRate,
      rentDueDay: validated.rentDueDay,
      occupancyStatus: 'active',
      joiningDate: new Date()
    });
    await tenant.save();

    // Mark Room Occupied
    room.status = 'occupied';
    room.currentTenantId = tenant._id;
    if (validated.initialMeterReading !== undefined) {
      room.currentMeterReading = validated.initialMeterReading;
      room.initialMeterReading = validated.initialMeterReading;
    }
    await room.save();

    await AuditLog.create({
      userId: req.user?._id,
      role: req.user?.role || 'owner',
      action: 'CREATE_TENANT',
      entity: 'Tenant',
      recordId: tenant._id.toString(),
      details: { tenantName: tenant.fullName, roomNumber: room.roomNumber, phone: cleanPhone },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(201).json({
      success: true,
      message: 'Tenant onboarded and room allotted successfully',
      data: {
        tenant,
        user: { id: user._id, username: user.username, phone: user.phone, role: user.role }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const vacateTenant = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { vacatedReason } = req.body;

    const tenant = await Tenant.findById(id);
    if (!tenant) {
      res.status(404).json({ success: false, message: 'Tenant not found' });
      return;
    }

    if (req.user?.role === 'owner' && tenant.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Unauthorized to vacate this tenant' });
      return;
    }

    tenant.occupancyStatus = 'vacated';
    tenant.vacatedDate = new Date();
    tenant.vacatedReason = vacatedReason || 'Vacated by landlord';
    await tenant.save();

    // Mark Room vacant
    await Room.findByIdAndUpdate(tenant.roomId, {
      status: 'vacant',
      currentTenantId: null
    });

    // Invalidate tenant user session
    await User.findByIdAndUpdate(tenant.userId, {
      status: 'inactive',
      $inc: { tokenVersion: 1 }
    });

    await AuditLog.create({
      userId: req.user?._id,
      role: req.user?.role || 'owner',
      action: 'VACATE_TENANT',
      entity: 'Tenant',
      recordId: tenant._id.toString(),
      details: { reason: tenant.vacatedReason },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: 'Tenant vacated successfully and room status updated to vacant'
    });
  } catch (error) {
    next(error);
  }
};

import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { Complaint } from '../models/Complaint';
import { Tenant } from '../models/Tenant';
import { AuthRequest } from '../middleware/auth.middleware';

const complaintSchema = z.object({
  category: z.enum(['noise', 'loud_music', 'misbehavior', 'cleanliness', 'common_area', 'property_damage', 'safety', 'other']).default('other'),
  againstRoom: z.string().optional(),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  evidence: z.array(z.string()).optional()
});

export const getComplaints = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const role = req.user?.role;
    let query: any = {};

    if (role === 'tenant') {
      const tenant = await Tenant.findOne({ userId: req.user?._id });
      if (!tenant) {
        res.status(200).json({ success: true, data: [] });
        return;
      }
      query.tenantId = tenant._id;
    } else if (role === 'owner') {
      query.ownerId = req.user?._id;
    }

    const complaints = await Complaint.find(query)
      .populate('tenantId', 'fullName mobileNumber')
      .populate('roomId', 'roomNumber floor')
      .populate('propertyId', 'name address')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: complaints });
  } catch (error) {
    next(error);
  }
};

export const createComplaint = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenant = await Tenant.findOne({ userId: req.user?._id });
    if (!tenant || !tenant.roomId) {
      res.status(400).json({ success: false, message: 'You must be assigned to an active room to raise a complaint.' });
      return;
    }

    const parsed = complaintSchema.parse(req.body);

    const complaint = await Complaint.create({
      tenantId: tenant._id,
      ownerId: tenant.ownerId,
      propertyId: tenant.propertyId,
      roomId: tenant.roomId,
      category: parsed.category,
      againstRoom: parsed.againstRoom,
      description: parsed.description,
      priority: parsed.priority,
      evidence: parsed.evidence || [],
      status: 'submitted'
    });

    res.status(201).json({ success: true, message: 'Complaint registered successfully', data: complaint });
  } catch (error) {
    next(error);
  }
};

export const updateComplaintStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, ownerRemarks } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found' });
      return;
    }

    if (req.user?.role !== 'superadmin' && complaint.ownerId.toString() !== req.user?._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    if (status) complaint.status = status;
    if (ownerRemarks !== undefined) complaint.ownerRemarks = ownerRemarks;
    if (status === 'resolved') {
      complaint.resolvedAt = new Date();
    }

    await complaint.save();
    res.status(200).json({ success: true, message: 'Complaint status updated', data: complaint });
  } catch (error) {
    next(error);
  }
};

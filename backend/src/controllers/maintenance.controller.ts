import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { MaintenanceRequest } from '../models/MaintenanceRequest';
import { Tenant } from '../models/Tenant';
import { AuthRequest } from '../middleware/auth.middleware';

const maintenanceSchema = z.object({
  category: z.enum(['plumbing', 'electricity', 'fan', 'light', 'water', 'door_lock', 'furniture', 'internet', 'other']).default('other'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  photos: z.array(z.string()).optional()
});

export const getMaintenanceRequests = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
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

    const requests = await MaintenanceRequest.find(query)
      .populate('tenantId', 'fullName mobileNumber')
      .populate('roomId', 'roomNumber floor')
      .populate('propertyId', 'name address')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    next(error);
  }
};

export const createMaintenanceRequest = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenant = await Tenant.findOne({ userId: req.user?._id });
    if (!tenant || !tenant.roomId) {
      res.status(400).json({ success: false, message: 'You must be assigned to an active room to submit a maintenance request.' });
      return;
    }

    const parsed = maintenanceSchema.parse(req.body);

    const ticket = await MaintenanceRequest.create({
      tenantId: tenant._id,
      ownerId: tenant.ownerId,
      propertyId: tenant.propertyId,
      roomId: tenant.roomId,
      category: parsed.category,
      description: parsed.description,
      priority: parsed.priority,
      photos: parsed.photos || [],
      status: 'submitted'
    });

    res.status(201).json({ success: true, message: 'Maintenance request created', data: ticket });
  } catch (error) {
    next(error);
  }
};

export const updateMaintenanceStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, repairCost, assignedTo, ownerRemarks } = req.body;
    const ticket = await MaintenanceRequest.findById(req.params.id);

    if (!ticket) {
      res.status(404).json({ success: false, message: 'Maintenance request not found' });
      return;
    }

    if (req.user?.role !== 'superadmin' && ticket.ownerId.toString() !== req.user?._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    if (status) ticket.status = status;
    if (repairCost !== undefined) ticket.repairCost = Number(repairCost);
    if (assignedTo !== undefined) ticket.assignedTo = assignedTo;
    if (ownerRemarks !== undefined) ticket.ownerRemarks = ownerRemarks;
    if (status === 'completed') {
      ticket.completedAt = new Date();
    }

    await ticket.save();
    res.status(200).json({ success: true, message: 'Maintenance request updated', data: ticket });
  } catch (error) {
    next(error);
  }
};

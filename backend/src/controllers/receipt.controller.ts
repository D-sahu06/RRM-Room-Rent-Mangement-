import { Response, NextFunction } from 'express';
import { Receipt } from '../models/Receipt';
import { Tenant } from '../models/Tenant';
import { AuthRequest } from '../middleware/auth.middleware';

export const getReceipts = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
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

    const receipts = await Receipt.find(query).sort({ generatedAt: -1 });
    res.status(200).json({ success: true, data: receipts });
  } catch (error) {
    next(error);
  }
};

export const getReceiptById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const receipt = await Receipt.findById(req.params.id);
    if (!receipt) {
      res.status(404).json({ success: false, message: 'Receipt not found' });
      return;
    }

    const role = req.user?.role;
    if (role === 'tenant') {
      const tenant = await Tenant.findOne({ userId: req.user?._id });
      if (!tenant || receipt.tenantId.toString() !== tenant._id.toString()) {
        res.status(403).json({ success: false, message: 'Access denied' });
        return;
      }
    } else if (role === 'owner' && receipt.ownerId.toString() !== req.user?._id.toString()) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    res.status(200).json({ success: true, data: receipt });
  } catch (error) {
    next(error);
  }
};

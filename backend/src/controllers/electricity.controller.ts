import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ElectricityBill } from '../models/ElectricityBill';
import { Room } from '../models/Room';
import { Tenant } from '../models/Tenant';
import { AuditLog } from '../models/AuditLog';
import { AuthRequest } from '../middleware/auth.middleware';

const recordReadingSchema = z.object({
  roomId: z.string().min(1, 'Room ID is required'),
  billingMonth: z.string().min(7, 'Billing Month (YYYY-MM) is required'),
  previousReading: z.number().min(0).optional(),
  currentReading: z.number().min(0, 'Current reading must be >= 0'),
  ratePerUnit: z.number().min(0).optional(),
  dueDate: z.string().optional(),
  readingDate: z.string().optional(),
  notes: z.string().optional()
});

export const getElectricityBills = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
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

    const bills = await ElectricityBill.find(query)
      .populate('roomId', 'roomNumber floor meterNumber electricityRatePerUnit')
      .populate('tenantId', 'fullName mobileNumber')
      .populate('propertyId', 'name address')
      .sort({ billingMonth: -1, createdAt: -1 });

    res.status(200).json({ success: true, data: bills });
  } catch (error) {
    next(error);
  }
};

export const recordMeterReading = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validated = recordReadingSchema.parse(req.body);

    const room = await Room.findById(validated.roomId);
    if (!room) {
      res.status(404).json({ success: false, message: 'Room not found' });
      return;
    }

    // Owner check
    if (req.user?.role === 'owner' && room.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Unauthorized for this room' });
      return;
    }

    const prevReading = validated.previousReading !== undefined
      ? validated.previousReading
      : (room.currentMeterReading ?? room.initialMeterReading ?? 0);

    if (validated.currentReading < prevReading) {
      res.status(400).json({
        success: false,
        message: `Current meter reading (${validated.currentReading}) cannot be lower than previous reading (${prevReading})`
      });
      return;
    }

    const tenant = await Tenant.findOne({ roomId: room._id, occupancyStatus: 'active' });
    if (!tenant) {
      res.status(400).json({
        success: false,
        message: 'No active tenant allotted to this room to bill electricity'
      });
      return;
    }

    const unitsConsumed = Math.round((validated.currentReading - prevReading) * 100) / 100;
    const ratePerUnit = validated.ratePerUnit || room.electricityRatePerUnit || 9;
    const totalAmount = Math.round(unitsConsumed * ratePerUnit);

    const bill = new ElectricityBill({
      propertyId: room.propertyId,
      roomId: room._id,
      tenantId: tenant._id,
      ownerId: room.ownerId,
      billingMonth: validated.billingMonth,
      meterNumber: room.meterNumber || 'MTR-SUB',
      previousReading: prevReading,
      currentReading: validated.currentReading,
      readingDate: validated.readingDate ? new Date(validated.readingDate) : new Date(),
      unitsConsumed,
      ratePerUnit,
      totalAmount,
      amountPaid: 0,
      remainingBalance: totalAmount,
      status: 'unpaid',
      notes: validated.notes
    });

    await bill.save();

    // Update room's current reading
    room.currentMeterReading = validated.currentReading;
    await room.save();

    await AuditLog.create({
      userId: req.user?._id,
      role: req.user?.role || 'owner',
      action: 'RECORD_METER_READING',
      entity: 'ElectricityBill',
      recordId: bill._id.toString(),
      details: { roomNumber: room.roomNumber, units: unitsConsumed, total: totalAmount },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(201).json({
      success: true,
      message: `Electricity bill for ${unitsConsumed} units (₹${totalAmount}) generated successfully`,
      data: bill
    });
  } catch (error) {
    next(error);
  }
};

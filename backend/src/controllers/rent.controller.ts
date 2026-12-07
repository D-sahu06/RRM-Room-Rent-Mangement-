import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { RentBill } from '../models/RentBill';
import { Tenant } from '../models/Tenant';
import { AuditLog } from '../models/AuditLog';
import { AuthRequest } from '../middleware/auth.middleware';

const generateBillSchema = z.object({
  tenantId: z.string().optional(),
  propertyId: z.string().optional(),
  billingMonth: z.string().min(7, 'Billing Month (YYYY-MM) is required'),
  additionalCharges: z.number().min(0).default(0),
  discount: z.number().min(0).default(0),
  lateFee: z.number().min(0).default(0),
  dueDate: z.string().optional()
});

const recordPaymentSchema = z.object({
  amount: z.number().min(1, 'Payment amount must be greater than 0'),
  paymentMethod: z.enum(['cash', 'upi', 'bank_transfer', 'other']).default('cash'),
  notes: z.string().optional()
});

export const getRentBills = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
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

      // Ensure active tenant has current month's bill generated
      const today = new Date();
      const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      const existingBill = await RentBill.findOne({ tenantId: tenant._id, billingMonth: currentMonth });
      if (!existingBill && tenant.occupancyStatus === 'active' && tenant.monthlyRent > 0) {
        const defaultDueDate = new Date();
        defaultDueDate.setDate(tenant.rentDueDay || 5);
        await RentBill.create({
          tenantId: tenant._id,
          ownerId: tenant.ownerId,
          propertyId: tenant.propertyId,
          roomId: tenant.roomId,
          billingMonth: currentMonth,
          rentAmount: tenant.monthlyRent,
          additionalCharges: 0,
          discount: 0,
          lateFee: 0,
          totalPayable: tenant.monthlyRent,
          amountPaid: 0,
          remainingBalance: tenant.monthlyRent,
          dueDate: defaultDueDate,
          status: 'unpaid'
        });
      }
    } else if (role === 'owner') {
      query.ownerId = req.user?._id;
    }

    const bills = await RentBill.find(query)
      .populate('tenantId', 'fullName mobileNumber email')
      .populate('roomId', 'roomNumber floor monthlyRent')
      .populate('propertyId', 'name address')
      .sort({ billingMonth: -1, createdAt: -1 });

    res.status(200).json({ success: true, data: bills });
  } catch (error) {
    next(error);
  }
};

export const generateRentBill = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validated = generateBillSchema.parse(req.body);

    // If single tenantId is provided
    if (validated.tenantId) {
      const tenant = await Tenant.findById(validated.tenantId);
      if (!tenant || tenant.occupancyStatus !== 'active') {
        res.status(404).json({ success: false, message: 'Active tenant not found' });
        return;
      }

      // Owner authorization check
      if (req.user?.role === 'owner' && tenant.ownerId.toString() !== req.user._id.toString()) {
        res.status(403).json({ success: false, message: 'Unauthorized for this tenant' });
        return;
      }

      // Check duplicate
      const existingBill = await RentBill.findOne({
        tenantId: tenant._id,
        billingMonth: validated.billingMonth
      });

      if (existingBill) {
        res.status(400).json({
          success: false,
          message: `Rent bill for month ${validated.billingMonth} already exists for this tenant`
        });
        return;
      }

      const rentAmount = tenant.monthlyRent;
      const additional = validated.additionalCharges || 0;
      const discount = validated.discount || 0;
      const lateFee = validated.lateFee || 0;
      const totalPayable = rentAmount + additional + lateFee - discount;

      const defaultDueDate = new Date();
      defaultDueDate.setDate(tenant.rentDueDay || 5);

      const bill = new RentBill({
        tenantId: tenant._id,
        ownerId: tenant.ownerId,
        propertyId: tenant.propertyId,
        roomId: tenant.roomId,
        billingMonth: validated.billingMonth,
        rentAmount,
        additionalCharges: additional,
        discount,
        lateFee,
        totalPayable,
        amountPaid: 0,
        remainingBalance: totalPayable,
        dueDate: validated.dueDate ? new Date(validated.dueDate) : defaultDueDate,
        status: 'unpaid'
      });

      await bill.save();

      res.status(201).json({
        success: true,
        message: 'Rent bill generated successfully',
        data: bill
      });
      return;
    }

    // Otherwise, generate for all active tenants in property or all properties of owner
    let tenantQuery: any = { occupancyStatus: 'active' };
    if (validated.propertyId) {
      tenantQuery.propertyId = validated.propertyId;
    }
    if (req.user?.role === 'owner') {
      tenantQuery.ownerId = req.user._id;
    }

    const tenants = await Tenant.find(tenantQuery);
    if (!tenants || tenants.length === 0) {
      res.status(400).json({
        success: false,
        message: 'No active tenants found in the selected property to generate rent bills.'
      });
      return;
    }

    const createdBills: any[] = [];
    const skippedTenants: string[] = [];

    for (const tenant of tenants) {
      const existing = await RentBill.findOne({
        tenantId: tenant._id,
        billingMonth: validated.billingMonth
      });

      if (existing) {
        skippedTenants.push(tenant.fullName);
        continue;
      }

      const rentAmount = tenant.monthlyRent;
      const additional = validated.additionalCharges || 0;
      const discount = validated.discount || 0;
      const lateFee = validated.lateFee || 0;
      const totalPayable = rentAmount + additional + lateFee - discount;

      const defaultDueDate = new Date();
      defaultDueDate.setDate(tenant.rentDueDay || 5);

      const bill = new RentBill({
        tenantId: tenant._id,
        ownerId: tenant.ownerId,
        propertyId: tenant.propertyId,
        roomId: tenant.roomId,
        billingMonth: validated.billingMonth,
        rentAmount,
        additionalCharges: additional,
        discount,
        lateFee,
        totalPayable,
        amountPaid: 0,
        remainingBalance: totalPayable,
        dueDate: validated.dueDate ? new Date(validated.dueDate) : defaultDueDate,
        status: 'unpaid'
      });

      await bill.save();
      createdBills.push(bill);
    }

    await AuditLog.create({
      userId: req.user?._id,
      role: req.user?.role || 'owner',
      action: 'GENERATE_RENT_BILLS',
      entity: 'RentBill',
      details: {
        month: validated.billingMonth,
        count: createdBills.length,
        skipped: skippedTenants.length
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch((err) => console.error('AuditLog error:', err));

    if (createdBills.length === 0) {
      res.status(200).json({
        success: true,
        message: `Rent bills for month ${validated.billingMonth} already exist for all ${tenants.length} tenant(s).`,
        data: []
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: `Generated ${createdBills.length} rent bill(s) for ${validated.billingMonth}.` +
        (skippedTenants.length > 0 ? ` (${skippedTenants.length} already existed)` : ''),
      data: createdBills
    });
  } catch (error) {
    next(error);
  }
};

export const recordManualRentPayment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { amount, paymentMethod, notes } = recordPaymentSchema.parse(req.body);

    const bill = await RentBill.findById(id);
    if (!bill) {
      res.status(404).json({ success: false, message: 'Rent bill not found' });
      return;
    }

    const newAmountPaid = bill.amountPaid + amount;
    const newRemainingBalance = Math.max(0, bill.totalPayable - newAmountPaid);
    const newStatus = newRemainingBalance === 0 ? 'paid' : 'partial';

    bill.amountPaid = newAmountPaid;
    bill.remainingBalance = newRemainingBalance;
    bill.status = newStatus;
    await bill.save();

    res.status(200).json({
      success: true,
      message: `Payment of ₹${amount} recorded successfully. Remaining balance: ₹${newRemainingBalance}`,
      data: bill
    });
  } catch (error) {
    next(error);
  }
};

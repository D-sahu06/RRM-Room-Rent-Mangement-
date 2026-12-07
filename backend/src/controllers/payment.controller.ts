import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Payment } from '../models/Payment';
import { Receipt } from '../models/Receipt';
import { RentBill } from '../models/RentBill';
import { ElectricityBill } from '../models/ElectricityBill';
import { Tenant } from '../models/Tenant';
import { Property } from '../models/Property';
import { Room } from '../models/Room';
import { AuditLog } from '../models/AuditLog';
import { AuthRequest } from '../middleware/auth.middleware';

const submitPaymentSchema = z.object({
  amount: z.number().min(1, 'Amount must be at least 1'),
  paymentMethod: z.enum(['upi', 'cash', 'bank_transfer', 'other']).default('upi'),
  billType: z.enum(['rent', 'electricity', 'deposit', 'combined', 'other']).default('rent'),
  transactionReference: z.string().trim().optional(),
  cashHandedTo: z.string().trim().optional(),
  paymentDate: z.string().optional(),
  rentBillId: z.string().optional(),
  electricityBillId: z.string().optional(),
  billingMonth: z.string().optional(),
  screenshot: z.string().optional(),
  notes: z.string().optional()
});

const verifyPaymentSchema = z.object({
  status: z.enum(['verified', 'rejected']),
  rejectionReason: z.string().optional()
});

export const getPayments = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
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

    const payments = await Payment.find(query)
      .populate('tenantId', 'fullName mobileNumber email')
      .populate('roomId', 'roomNumber floor')
      .populate('propertyId', 'name address')
      .populate('receiptId')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: payments });
  } catch (error) {
    next(error);
  }
};

export const submitPayment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (req.user?.role !== 'tenant') {
      res.status(403).json({ success: false, message: 'Only authorized tenants can submit UPI payments' });
      return;
    }

    const tenant = await Tenant.findOne({ userId: req.user._id, occupancyStatus: 'active' });
    if (!tenant) {
      res.status(403).json({ success: false, message: 'Active tenancy required to submit payments' });
      return;
    }

    const validated = submitPaymentSchema.parse(req.body);
    const paymentId = `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const paymentMethod = validated.paymentMethod || 'upi';
    let transactionRef = validated.transactionReference?.trim();

    if (paymentMethod === 'upi') {
      if (!transactionRef || transactionRef.length < 6) {
        res.status(400).json({
          success: false,
          message: 'Valid 12-digit UPI / Bank Transaction Reference (UTR) is required for UPI payments'
        });
        return;
      }
    } else if (paymentMethod === 'cash') {
      if (!transactionRef) {
        transactionRef = `CASH-${Date.now().toString().slice(-6)}`;
      }
    }

    const paymentDate = validated.paymentDate ? new Date(validated.paymentDate) : new Date();
    let finalNotes = validated.notes || '';
    if (paymentMethod === 'cash' && validated.cashHandedTo) {
      finalNotes = `Cash handed over to: ${validated.cashHandedTo}. ${finalNotes}`.trim();
    }

    const payment = new Payment({
      paymentId,
      tenantId: tenant._id,
      ownerId: tenant.ownerId,
      propertyId: tenant.propertyId,
      roomId: tenant.roomId,
      billType: validated.billType,
      amount: validated.amount,
      paymentMethod,
      transactionReference: transactionRef,
      rentBillId: validated.rentBillId || null,
      electricityBillId: validated.electricityBillId || null,
      billingMonth: validated.billingMonth,
      screenshot: validated.screenshot,
      notes: finalNotes || undefined,
      status: 'pending_verification',
      paymentDate
    });

    await payment.save();

    await AuditLog.create({
      userId: req.user._id,
      role: 'tenant',
      action: 'SUBMIT_PAYMENT',
      entity: 'Payment',
      recordId: payment._id.toString(),
      details: {
        method: paymentMethod,
        ref: transactionRef,
        amount: validated.amount
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(201).json({
      success: true,
      message: paymentMethod === 'cash'
        ? 'Cash payment recorded successfully! Your landlord will verify and acknowledge receipt.'
        : 'Payment submitted successfully! Your landlord will verify the 12-digit UTR and issue a receipt.',
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = verifyPaymentSchema.parse(req.body);

    const payment = await Payment.findById(id);
    if (!payment) {
      res.status(404).json({ success: false, message: 'Payment record not found' });
      return;
    }

    if (req.user?.role === 'owner' && payment.ownerId.toString() !== req.user._id.toString()) {
      res.status(403).json({ success: false, message: 'Unauthorized for this payment verification' });
      return;
    }

    payment.status = status;
    payment.verifiedBy = req.user?._id;
    payment.verifiedAt = new Date();

    if (status === 'rejected') {
      payment.rejectionReason = rejectionReason || 'Payment verification failed';
      await payment.save();

      res.status(200).json({
        success: true,
        message: 'Payment rejected with stated reason',
        data: payment
      });
      return;
    }

    // If verified, generate Receipt
    const tenant = await Tenant.findById(payment.tenantId);
    const property = await Property.findById(payment.propertyId);
    const room = await Room.findById(payment.roomId);

    const receiptNumber = `REC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const receipt = new Receipt({
      receiptNumber,
      paymentId: payment._id,
      tenantId: payment.tenantId,
      ownerId: payment.ownerId,
      propertyDetails: {
        name: property?.name || 'Sahu Home',
        address: `${property?.address?.building || ''}, ${property?.address?.locality || ''}, ${property?.address?.city || ''}`,
        ownerName: property?.ownerDisplayName || 'Landlord',
        ownerContact: property?.ownerContact || ''
      },
      tenantDetails: {
        name: tenant?.fullName || 'Resident',
        phone: tenant?.mobileNumber || '',
        roomNumber: room?.roomNumber || '01'
      },
      paymentDetails: {
        billType: payment.billType,
        billingMonth: payment.billingMonth,
        amount: payment.amount,
        paymentMethod: payment.paymentMethod,
        transactionReference: payment.transactionReference,
        paymentDate: payment.paymentDate,
        remainingBalance: 0
      },
      generatedAt: new Date()
    });

    await receipt.save();
    payment.receiptId = receipt._id;
    await payment.save();

    // If linked to rent bill, update rent bill
    if (payment.rentBillId) {
      await RentBill.findByIdAndUpdate(payment.rentBillId, {
        status: 'paid',
        $inc: { amountPaid: payment.amount },
        remainingBalance: 0
      });
    }

    // If linked to electricity bill, update electricity bill
    if (payment.electricityBillId) {
      await ElectricityBill.findByIdAndUpdate(payment.electricityBillId, {
        status: 'paid',
        $inc: { amountPaid: payment.amount },
        remainingBalance: 0
      });
    }

    await AuditLog.create({
      userId: req.user?._id,
      role: req.user?.role || 'owner',
      action: 'VERIFY_PAYMENT',
      entity: 'Payment',
      recordId: payment._id.toString(),
      details: { receiptNumber, amount: payment.amount },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }).catch(err => console.error('AuditLog error:', err));

    res.status(200).json({
      success: true,
      message: 'Payment verified and official receipt generated successfully',
      data: { payment, receipt }
    });
  } catch (error) {
    next(error);
  }
};

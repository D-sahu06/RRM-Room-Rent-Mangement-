import mongoose, { Document, Schema } from 'mongoose';

export type PaymentMethod = 'upi' | 'cash' | 'bank_transfer' | 'other';
export type PaymentType = 'rent' | 'electricity' | 'deposit' | 'combined' | 'other';
export type PaymentStatus = 'payment_submitted' | 'pending_verification' | 'verified' | 'rejected';

export interface IPayment extends Document {
  paymentId: string;
  tenantId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  propertyId: mongoose.Types.ObjectId;
  roomId: mongoose.Types.ObjectId;
  billType: PaymentType;
  rentBillId?: mongoose.Types.ObjectId | null;
  electricityBillId?: mongoose.Types.ObjectId | null;
  billingMonth?: string;
  amount: number;
  paymentDate: Date;
  paymentMethod: PaymentMethod;
  transactionReference?: string;
  screenshot?: string;
  status: PaymentStatus;
  verifiedBy?: mongoose.Types.ObjectId | null;
  verifiedAt?: Date;
  rejectionReason?: string;
  recordedBy?: mongoose.Types.ObjectId;
  notes?: string;
  receiptId?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    paymentId: { type: String, required: true, unique: true, index: true },
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    billType: {
      type: String,
      enum: ['rent', 'electricity', 'deposit', 'combined', 'other'],
      default: 'rent',
      required: true
    },
    rentBillId: { type: Schema.Types.ObjectId, ref: 'RentBill', default: null },
    electricityBillId: { type: Schema.Types.ObjectId, ref: 'ElectricityBill', default: null },
    billingMonth: { type: String },
    amount: { type: Number, required: true, min: 1 },
    paymentDate: { type: Date, required: true, default: Date.now },
    paymentMethod: {
      type: String,
      enum: ['upi', 'cash', 'bank_transfer', 'other'],
      default: 'upi',
      required: true
    },
    transactionReference: { type: String, trim: true },
    screenshot: { type: String },
    status: {
      type: String,
      enum: ['payment_submitted', 'pending_verification', 'verified', 'rejected'],
      default: 'payment_submitted',
      index: true
    },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date },
    rejectionReason: { type: String },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String },
    receiptId: { type: Schema.Types.ObjectId, ref: 'Receipt', default: null }
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', PaymentSchema);

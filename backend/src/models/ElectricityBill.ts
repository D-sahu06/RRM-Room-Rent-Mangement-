import mongoose, { Document, Schema } from 'mongoose';

export type ElectricityBillStatus = 'unpaid' | 'partial' | 'paid' | 'payment_submitted' | 'pending_verification';

export interface IElectricityBill extends Document {
  propertyId: mongoose.Types.ObjectId;
  roomId: mongoose.Types.ObjectId;
  tenantId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  billingMonth: string; // "YYYY-MM"
  meterNumber?: string;
  previousReading: number;
  currentReading: number;
  readingDate: Date;
  unitsConsumed: number;
  ratePerUnit: number;
  totalAmount: number;
  amountPaid: number;
  remainingBalance: number;
  status: ElectricityBillStatus;
  notes?: string;
  isMeterReset: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ElectricityBillSchema = new Schema<IElectricityBill>(
  {
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    billingMonth: { type: String, required: true, index: true },
    meterNumber: { type: String },
    previousReading: { type: Number, required: true, min: 0 },
    currentReading: { type: Number, required: true, min: 0 },
    readingDate: { type: Date, required: true, default: Date.now },
    unitsConsumed: { type: Number, required: true, min: 0 },
    ratePerUnit: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    remainingBalance: { type: Number, required: true },
    status: {
      type: String,
      enum: ['unpaid', 'partial', 'paid', 'payment_submitted', 'pending_verification'],
      default: 'unpaid',
      index: true
    },
    notes: { type: String },
    isMeterReset: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const ElectricityBill = mongoose.model<IElectricityBill>('ElectricityBill', ElectricityBillSchema);

import mongoose, { Document, Schema } from 'mongoose';

export type RentBillStatus = 'unpaid' | 'partial' | 'paid' | 'overdue' | 'payment_submitted' | 'pending_verification';

export interface IRentBill extends Document {
  tenantId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  propertyId: mongoose.Types.ObjectId;
  roomId: mongoose.Types.ObjectId;
  billingMonth: string; // "YYYY-MM"
  rentAmount: number;
  additionalCharges: number;
  discount: number;
  lateFee: number;
  totalPayable: number;
  amountPaid: number;
  remainingBalance: number;
  dueDate: Date;
  status: RentBillStatus;
  createdAt: Date;
  updatedAt: Date;
}

const RentBillSchema = new Schema<IRentBill>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    billingMonth: { type: String, required: true, index: true }, // Format: YYYY-MM
    rentAmount: { type: Number, required: true, min: 0 },
    additionalCharges: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    lateFee: { type: Number, default: 0, min: 0 },
    totalPayable: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    remainingBalance: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['unpaid', 'partial', 'paid', 'overdue', 'payment_submitted', 'pending_verification'],
      default: 'unpaid',
      index: true
    }
  },
  { timestamps: true }
);

// Prevent duplicate bills for the same tenant and billing month
RentBillSchema.index({ tenantId: 1, billingMonth: 1 }, { unique: true });

export const RentBill = mongoose.model<IRentBill>('RentBill', RentBillSchema);

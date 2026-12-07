import mongoose, { Document, Schema } from 'mongoose';

export interface IReceipt extends Document {
  receiptNumber: string;
  paymentId: mongoose.Types.ObjectId;
  tenantId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  propertyDetails: {
    name: string;
    address: string;
    ownerName: string;
    ownerContact: string;
  };
  tenantDetails: {
    name: string;
    phone: string;
    roomNumber: string;
  };
  paymentDetails: {
    billType: string;
    billingMonth?: string;
    amount: number;
    paymentMethod: string;
    transactionReference?: string;
    paymentDate: Date;
    remainingBalance: number;
  };
  generatedAt: Date;
}

const ReceiptSchema = new Schema<IReceipt>(
  {
    receiptNumber: { type: String, required: true, unique: true, index: true },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment', required: true, unique: true },
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    propertyDetails: {
      name: { type: String, required: true },
      address: { type: String, required: true },
      ownerName: { type: String, required: true },
      ownerContact: { type: String, required: true }
    },
    tenantDetails: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      roomNumber: { type: String, required: true }
    },
    paymentDetails: {
      billType: { type: String, required: true },
      billingMonth: { type: String },
      amount: { type: Number, required: true },
      paymentMethod: { type: String, required: true },
      transactionReference: { type: String },
      paymentDate: { type: Date, required: true },
      remainingBalance: { type: Number, required: true }
    },
    generatedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const Receipt = mongoose.model<IReceipt>('Receipt', ReceiptSchema);

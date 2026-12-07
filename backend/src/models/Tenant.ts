import mongoose, { Document, Schema } from 'mongoose';

export type IdProofType = 'aadhaar' | 'pan' | 'voter_id' | 'passport' | 'driving_license' | 'other';
export type OccupancyStatus = 'active' | 'vacated';

export interface ITenant extends Document {
  userId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  propertyId: mongoose.Types.ObjectId;
  roomId: mongoose.Types.ObjectId;
  fullName: string;
  mobileNumber: string;
  email?: string;
  permanentAddress?: string;
  emergencyContact?: {
    name?: string;
    phone?: string;
  };
  idProofType?: IdProofType;
  idProofNumber?: string;
  joiningDate: Date;
  rentDueDay: number;
  monthlyRent: number;
  securityDeposit: number;
  depositBalance: number;
  electricityRate: number;
  agreementStartDate?: Date;
  agreementEndDate?: Date;
  agreementDocument?: string;
  notes?: string;
  occupancyStatus: OccupancyStatus;
  vacatedDate?: Date;
  vacatedReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TenantSchema = new Schema<ITenant>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    mobileNumber: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    permanentAddress: { type: String, trim: true },
    emergencyContact: {
      name: { type: String, trim: true },
      phone: { type: String, trim: true }
    },
    idProofType: {
      type: String,
      enum: ['aadhaar', 'pan', 'voter_id', 'passport', 'driving_license', 'other'],
      default: 'aadhaar'
    },
    idProofNumber: { type: String, trim: true },
    joiningDate: { type: Date, required: true, default: Date.now },
    rentDueDay: { type: Number, default: 1, min: 1, max: 28 },
    monthlyRent: { type: Number, required: true, min: 0 },
    securityDeposit: { type: Number, default: 0, min: 0 },
    depositBalance: { type: Number, default: 0 },
    electricityRate: { type: Number, default: 8, min: 0 },
    agreementStartDate: { type: Date },
    agreementEndDate: { type: Date },
    agreementDocument: { type: String },
    notes: { type: String },
    occupancyStatus: {
      type: String,
      enum: ['active', 'vacated'],
      default: 'active',
      index: true
    },
    vacatedDate: { type: Date },
    vacatedReason: { type: String }
  },
  { timestamps: true }
);

export const Tenant = mongoose.model<ITenant>('Tenant', TenantSchema);

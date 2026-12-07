import mongoose, { Document, Schema } from 'mongoose';

export type RoomType = 'single' | 'double' | 'shared' | 'other';
export type RoomStatus = 'vacant' | 'occupied' | 'maintenance';
export type MeterType = 'individual' | 'submeter' | 'shared' | 'none';

export interface IRoom extends Document {
  propertyId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  roomNumber: string;
  floor: number;
  roomType: RoomType;
  monthlyRent: number;
  securityDeposit: number;
  images: string[];
  description?: string;
  amenities: string[];
  meterType: MeterType;
  meterNumber?: string;
  electricityRatePerUnit: number;
  initialMeterReading: number;
  currentMeterReading: number;
  status: RoomStatus;
  currentTenantId?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const RoomSchema = new Schema<IRoom>(
  {
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    roomNumber: { type: String, required: true, trim: true },
    floor: { type: Number, default: 0 },
    roomType: {
      type: String,
      enum: ['single', 'double', 'shared', 'other'],
      default: 'single',
      required: true
    },
    monthlyRent: { type: Number, required: true, min: 0 },
    securityDeposit: { type: Number, default: 0, min: 0 },
    images: [{ type: String }],
    description: { type: String },
    amenities: [{ type: String }],
    meterType: {
      type: String,
      enum: ['individual', 'submeter', 'shared', 'none'],
      default: 'individual'
    },
    meterNumber: { type: String, trim: true },
    electricityRatePerUnit: { type: Number, default: 8, min: 0 },
    initialMeterReading: { type: Number, default: 0, min: 0 },
    currentMeterReading: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['vacant', 'occupied', 'maintenance'],
      default: 'vacant',
      required: true,
      index: true
    },
    currentTenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', default: null }
  },
  { timestamps: true }
);

// Prevent duplicate room numbers within the same property
RoomSchema.index({ propertyId: 1, roomNumber: 1 }, { unique: true });

export const Room = mongoose.model<IRoom>('Room', RoomSchema);

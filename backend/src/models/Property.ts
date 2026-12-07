import mongoose, { Document, Schema } from 'mongoose';

export type PropertyType = 'house' | 'apartment' | 'building' | 'hostel' | 'other';

export interface IProperty extends Document {
  ownerId: mongoose.Types.ObjectId;
  name: string;
  propertyType: PropertyType;
  coverImage?: string;
  images: string[];
  address: {
    building: string;
    locality: string;
    city: string;
    state: string;
    pinCode: string;
  };
  description?: string;
  totalFloors: number;
  amenities: string[];
  ownerDisplayName?: string;
  ownerContact?: string;
  managerName?: string;
  managerContact?: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PropertySchema = new Schema<IProperty>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    propertyType: {
      type: String,
      enum: ['house', 'apartment', 'building', 'hostel', 'other'],
      default: 'house',
      required: true
    },
    coverImage: { type: String },
    images: [{ type: String }],
    address: {
      building: { type: String, required: true, trim: true },
      locality: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pinCode: { type: String, required: true, trim: true }
    },
    description: { type: String },
    totalFloors: { type: Number, default: 1 },
    amenities: [{ type: String }],
    ownerDisplayName: { type: String, trim: true },
    ownerContact: { type: String, trim: true },
    managerName: { type: String, trim: true },
    managerContact: { type: String, trim: true },
    isArchived: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

export const Property = mongoose.model<IProperty>('Property', PropertySchema);

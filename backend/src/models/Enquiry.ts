import mongoose, { Document, Schema } from 'mongoose';

export type EnquiryStatus = 'new' | 'contacted' | 'closed';

export interface IEnquiry extends Document {
  name: string;
  phone: string;
  email?: string;
  propertyId: mongoose.Types.ObjectId;
  roomId?: mongoose.Types.ObjectId | null;
  roomNumber?: string;
  message?: string;
  status: EnquiryStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', default: null },
    roomNumber: { type: String, trim: true },
    message: { type: String, trim: true },
    status: {
      type: String,
      enum: ['new', 'contacted', 'closed'],
      default: 'new',
      index: true
    },
    notes: { type: String }
  },
  { timestamps: true }
);

export const Enquiry = mongoose.model<IEnquiry>('Enquiry', EnquirySchema);

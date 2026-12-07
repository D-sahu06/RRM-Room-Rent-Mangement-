import mongoose, { Document, Schema } from 'mongoose';

export type ComplaintCategory = 'noise' | 'loud_music' | 'misbehavior' | 'cleanliness' | 'common_area' | 'property_damage' | 'safety' | 'other';
export type ComplaintPriority = 'low' | 'medium' | 'high' | 'urgent';
export type ComplaintStatus = 'submitted' | 'under_review' | 'in_progress' | 'resolved' | 'rejected' | 'reopened';

export interface IComplaint extends Document {
  tenantId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  propertyId: mongoose.Types.ObjectId;
  roomId: mongoose.Types.ObjectId;
  category: ComplaintCategory;
  againstRoom?: string;
  description: string;
  priority: ComplaintPriority;
  evidence: string[];
  status: ComplaintStatus;
  ownerRemarks?: string;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintSchema = new Schema<IComplaint>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    category: {
      type: String,
      enum: ['noise', 'loud_music', 'misbehavior', 'cleanliness', 'common_area', 'property_damage', 'safety', 'other'],
      default: 'other',
      required: true
    },
    againstRoom: { type: String, trim: true },
    description: { type: String, required: true },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    },
    evidence: [{ type: String }],
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'in_progress', 'resolved', 'rejected', 'reopened'],
      default: 'submitted',
      index: true
    },
    ownerRemarks: { type: String },
    resolvedAt: { type: Date }
  },
  { timestamps: true }
);

export const Complaint = mongoose.model<IComplaint>('Complaint', ComplaintSchema);

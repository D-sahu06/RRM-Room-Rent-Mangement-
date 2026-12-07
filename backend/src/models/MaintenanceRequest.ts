import mongoose, { Document, Schema } from 'mongoose';

export type MaintenanceCategory = 'plumbing' | 'electricity' | 'fan' | 'light' | 'water' | 'door_lock' | 'furniture' | 'internet' | 'other';
export type MaintenancePriority = 'low' | 'medium' | 'high' | 'urgent';
export type MaintenanceStatus = 'submitted' | 'pending' | 'in_progress' | 'completed' | 'rejected';

export interface IMaintenanceRequest extends Document {
  tenantId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  propertyId: mongoose.Types.ObjectId;
  roomId: mongoose.Types.ObjectId;
  category: MaintenanceCategory;
  description: string;
  priority: MaintenancePriority;
  photos: string[];
  status: MaintenanceStatus;
  repairCost: number;
  assignedTo?: string;
  ownerRemarks?: string;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MaintenanceRequestSchema = new Schema<IMaintenanceRequest>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    category: {
      type: String,
      enum: ['plumbing', 'electricity', 'fan', 'light', 'water', 'door_lock', 'furniture', 'internet', 'other'],
      default: 'other',
      required: true
    },
    description: { type: String, required: true },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    },
    photos: [{ type: String }],
    status: {
      type: String,
      enum: ['submitted', 'pending', 'in_progress', 'completed', 'rejected'],
      default: 'submitted',
      index: true
    },
    repairCost: { type: Number, default: 0, min: 0 },
    assignedTo: { type: String, trim: true },
    ownerRemarks: { type: String },
    completedAt: { type: Date }
  },
  { timestamps: true }
);

export const MaintenanceRequest = mongoose.model<IMaintenanceRequest>('MaintenanceRequest', MaintenanceRequestSchema);

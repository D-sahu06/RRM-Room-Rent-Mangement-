import mongoose, { Document, Schema } from 'mongoose';

export type NotificationType = 'rent' | 'payment' | 'electricity' | 'document' | 'complaint' | 'maintenance' | 'system' | 'tenant_notice' | 'out_of_station';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  senderId?: mongoose.Types.ObjectId;
  senderName?: string;
  senderRole?: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
  eventDate?: string;
  priority?: 'normal' | 'alert' | 'urgent';
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User' },
    senderName: { type: String },
    senderRole: { type: String },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['rent', 'payment', 'electricity', 'document', 'complaint', 'maintenance', 'system', 'tenant_notice', 'out_of_station'],
      default: 'system',
      required: true
    },
    link: { type: String },
    eventDate: { type: String },
    priority: {
      type: String,
      enum: ['normal', 'alert', 'urgent'],
      default: 'normal'
    },
    isRead: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);

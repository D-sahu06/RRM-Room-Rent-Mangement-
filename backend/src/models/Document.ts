import mongoose, { Document, Schema } from 'mongoose';

export type DocumentType = 'aadhaar' | 'pan' | 'voter_id' | 'passport' | 'driving_license' | 'agreement' | 'photo' | 'other';
export type DocumentVerificationStatus = 'pending' | 'under_review' | 'verified' | 'rejected';

export interface IDocumentModel extends Document {
  tenantId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  documentType: DocumentType;
  title: string;
  documentNumber?: string;
  filePath: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  status: DocumentVerificationStatus;
  rejectionReason?: string;
  verifiedBy?: mongoose.Types.ObjectId | null;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new Schema<IDocumentModel>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    documentType: {
      type: String,
      enum: ['aadhaar', 'pan', 'voter_id', 'passport', 'driving_license', 'agreement', 'photo', 'other'],
      default: 'aadhaar',
      required: true
    },
    title: { type: String, required: true, trim: true },
    documentNumber: { type: String, trim: true },
    filePath: { type: String, required: true },
    fileName: { type: String, required: true },
    fileSize: { type: Number, required: true },
    mimeType: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'verified', 'rejected'],
      default: 'pending',
      index: true
    },
    rejectionReason: { type: String },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date }
  },
  { timestamps: true }
);

export const DocumentModel = mongoose.model<IDocumentModel>('Document', DocumentSchema);

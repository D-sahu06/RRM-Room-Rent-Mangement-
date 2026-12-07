import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export type UserRole = 'superadmin' | 'owner' | 'tenant';
export type UserStatus = 'active' | 'inactive' | 'suspended' | 'removed';

export interface IUser extends Document {
  name: string;
  email?: string;
  phone: string;
  username?: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
  tokenVersion: number;
  avatar?: string;
  ownerProfile?: {
    upiId?: string;
    upiDisplayName?: string;
    upiQrImage?: string;
    paymentInstructions?: string;
    address?: string;
  };
  tenantProfile?: {
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    permanentAddress?: string;
    gender?: string;
    dob?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true, sparse: true, index: true },
    phone: { type: String, required: true, trim: true, unique: true, index: true },
    username: { type: String, lowercase: true, trim: true, sparse: true, unique: true, index: true },
    password: { type: String, select: false },
    role: {
      type: String,
      enum: ['superadmin', 'owner', 'tenant'],
      default: 'tenant',
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended', 'removed'],
      default: 'active',
      required: true,
      index: true
    },
    tokenVersion: { type: Number, default: 0 },
    avatar: { type: String },
    ownerProfile: {
      upiId: { type: String, trim: true },
      upiDisplayName: { type: String, trim: true },
      upiQrImage: { type: String },
      paymentInstructions: { type: String },
      address: { type: String }
    },
    tenantProfile: {
      emergencyContactName: { type: String, trim: true },
      emergencyContactPhone: { type: String, trim: true },
      permanentAddress: { type: String, trim: true },
      gender: { type: String },
      dob: { type: Date }
    }
  },
  { timestamps: true }
);

UserSchema.pre<IUser>('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model<IUser>('User', UserSchema);

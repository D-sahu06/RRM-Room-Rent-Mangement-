export type UserRole = 'superadmin' | 'owner' | 'tenant';
export type UserStatus = 'active' | 'inactive' | 'suspended' | 'removed';

export interface User {
  id: string;
  name: string;
  email?: string;
  phone: string;
  username?: string;
  role: UserRole;
  status: UserStatus;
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
    dob?: string;
  };
  tenantData?: any;
}

export interface Property {
  _id: string;
  ownerId: string;
  name: string;
  propertyType: 'house' | 'apartment' | 'building' | 'hostel' | 'other';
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
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  _id: string;
  propertyId: string | Property;
  ownerId: string;
  roomNumber: string;
  floor: number;
  roomType: 'single' | 'double' | 'shared' | 'other';
  monthlyRent: number;
  securityDeposit: number;
  images: string[];
  description?: string;
  amenities: string[];
  meterType: 'individual' | 'submeter' | 'shared' | 'none';
  meterNumber?: string;
  electricityRatePerUnit: number;
  initialMeterReading: number;
  currentMeterReading: number;
  status: 'vacant' | 'occupied' | 'maintenance';
  currentTenantId?: string | Tenant | null;
  createdAt: string;
  updatedAt: string;
}

export interface Tenant {
  _id: string;
  userId: string | User;
  ownerId: string;
  propertyId: string | Property;
  roomId: string | Room;
  fullName: string;
  mobileNumber: string;
  email?: string;
  permanentAddress?: string;
  emergencyContact?: {
    name?: string;
    phone?: string;
  };
  idProofType?: string;
  idProofNumber?: string;
  joiningDate: string;
  rentDueDay: number;
  monthlyRent: number;
  securityDeposit: number;
  depositBalance: number;
  electricityRate: number;
  agreementStartDate?: string;
  agreementEndDate?: string;
  occupancyStatus: 'active' | 'vacated';
  createdAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  user?: User;
  token?: string;
  redirectPath?: string;
  errors?: Array<{ field: string; message: string }>;
}

export interface OwnerItem {
  _id: string;
  id: string;
  name: string;
  email?: string;
  phone: string;
  username?: string;
  role: 'owner';
  status: UserStatus;
  ownerProfile?: {
    upiId?: string;
    upiDisplayName?: string;
    address?: string;
  };
  propertiesCount: number;
  properties: Array<{ id: string; name: string; city?: string }>;
  totalRooms: number;
  occupiedRooms: number;
  createdAt: string;
}

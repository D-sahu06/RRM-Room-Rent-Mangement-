import mongoose from 'mongoose';
import { ENV } from '../config/env';
import { User } from '../models/User';
import { Property } from '../models/Property';
import { Room } from '../models/Room';
import { Tenant } from '../models/Tenant';

const seedDatabase = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB at', ENV.MONGODB_URI);
    await mongoose.connect(ENV.MONGODB_URI);

    // 1. Check or create Super Admin
    let admin = await User.findOne({ role: 'superadmin' });
    if (!admin) {
      admin = new User({
        name: 'System Super Admin',
        email: 'admin@roomrent.com',
        username: 'admin',
        phone: '9876543210',
        password: 'admin123',
        role: 'superadmin',
        status: 'active'
      });
      await admin.save();
      console.log('[Seed] Super Admin created: admin@roomrent.com / admin123');
    } else {
      console.log('[Seed] Super Admin already exists');
    }

    // 2. Check or create Owner (Sahu Home)
    let owner = await User.findOne({ username: 'sahu_owner' });
    if (!owner) {
      owner = new User({
        name: 'Dewansh Sahu',
        email: 'owner@roomrent.com',
        username: 'sahu_owner',
        phone: '7869135957',
        password: 'owner123',
        role: 'owner',
        status: 'active',
        ownerProfile: {
          upiId: 'sahu@upi',
          upiDisplayName: 'Dewansh Sahu (Sahu Home)',
          paymentInstructions: 'Please specify your Room Number in UPI payment notes and submit the 12-digit UTR on this portal for instant verification.',
          address: '285/3, Kushwah Shree Nagar, Indore, Madhya Pradesh'
        }
      });
      await owner.save();
      console.log('[Seed] Owner created: owner@roomrent.com (sahu_owner) / owner123');
    } else {
      console.log('[Seed] Owner already exists');
    }

    // 3. Ensure Default Property "Sahu Home"
    let property = await Property.findOne({ ownerId: owner._id, name: 'Sahu Home' });
    if (!property) {
      property = new Property({
        ownerId: owner._id,
        name: 'Sahu Home',
        propertyType: 'house',
        address: {
          building: '285/3',
          locality: 'Kushwah Shree Nagar',
          city: 'Indore',
          state: 'Madhya Pradesh',
          pinCode: '452001'
        },
        description: 'Peaceful residential rental property situated in Kushwah Shree Nagar, Indore. Features 7 comfortable, well-ventilated rooms with independent digital submeters (₹9/unit), 24/7 water facility, clean bathrooms, and two-wheeler parking in a secure, quiet environment.',
        totalFloors: 2,
        amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity (₹9/unit)', 'Ventilation', 'Two-Wheeler Parking'],
        ownerDisplayName: 'Dewansh Sahu',
        ownerContact: '+91 7869135957',
        coverImage: 'https://images.unsplash.com/photo-1568605117-cd34c5db4d1d?auto=format&fit=crop&w=1200&q=80',
        images: [
          'https://images.unsplash.com/photo-1568605117-cd34c5db4d1d?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80'
        ]
      });
      await property.save();
      console.log('[Seed] Property created: Sahu Home');
    }

    // 4. Create initial rooms for Sahu Home (7 actual rooms)
    const existingRoomsCount = await Room.countDocuments({ propertyId: property._id });
    if (existingRoomsCount === 0) {
      const roomDefinitions = [
        { roomNumber: '01', floor: 1, roomType: 'single', monthlyRent: 1700, securityDeposit: 1700, meterType: 'submeter', meterNumber: 'MTR-01', electricityRatePerUnit: 9, initialMeterReading: 100, currentMeterReading: 100, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Comfortable single room with essential facilities for convenient everyday living.' },
        { roomNumber: '02', floor: 1, roomType: 'single', monthlyRent: 1700, securityDeposit: 1700, meterType: 'submeter', meterNumber: 'MTR-02', electricityRatePerUnit: 9, initialMeterReading: 120, currentMeterReading: 120, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Comfortable single room with essential facilities for convenient everyday living.' },
        { roomNumber: '03', floor: 1, roomType: 'double', monthlyRent: 2000, securityDeposit: 2000, meterType: 'submeter', meterNumber: 'MTR-03', electricityRatePerUnit: 9, initialMeterReading: 140, currentMeterReading: 140, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Spacious double room suitable for comfortable shared living.' },
        { roomNumber: '04', floor: 2, roomType: 'single', monthlyRent: 1700, securityDeposit: 1700, meterType: 'submeter', meterNumber: 'MTR-04', electricityRatePerUnit: 9, initialMeterReading: 180, currentMeterReading: 180, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Comfortable single room with essential facilities for convenient everyday living.' },
        { roomNumber: '05', floor: 2, roomType: 'single', monthlyRent: 1700, securityDeposit: 1700, meterType: 'submeter', meterNumber: 'MTR-05', electricityRatePerUnit: 9, initialMeterReading: 195, currentMeterReading: 195, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Comfortable single room with essential facilities for convenient everyday living.' },
        { roomNumber: '06', floor: 2, roomType: 'double', monthlyRent: 2000, securityDeposit: 2000, meterType: 'submeter', meterNumber: 'MTR-06', electricityRatePerUnit: 9, initialMeterReading: 220, currentMeterReading: 220, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Spacious double room suitable for comfortable shared living.' },
        { roomNumber: '07', floor: 2, roomType: 'other', monthlyRent: 1400, securityDeposit: 1400, meterType: 'submeter', meterNumber: 'MTR-07', electricityRatePerUnit: 9, initialMeterReading: 90, currentMeterReading: 90, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Compact and affordable room designed for comfortable everyday living.' }
      ];

      for (const r of roomDefinitions) {
        await Room.create({
          propertyId: property._id,
          ownerId: owner._id,
          ...r,
          status: 'vacant',
          images: [
            'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80'
          ]
        });
      }
      console.log(`[Seed] Created ${roomDefinitions.length} rooms for Sahu Home`);
    }

    // 5. Seed an authorized active Tenant account linked to Room 01 for testing Tenant Login
    let tenantUser = await User.findOne({
      $or: [{ username: 'rahul_tenant' }, { phone: '9123456780' }]
    });
    const room01 = await Room.findOne({ propertyId: property._id, roomNumber: '01' });

    if (!tenantUser && room01) {
      tenantUser = new User({
        name: 'Rahul Sharma',
        email: 'tenant@roomrent.com',
        username: 'rahul_tenant',
        phone: '9123456780',
        password: 'tenant123',
        role: 'tenant',
        status: 'active',
        tenantProfile: {
          emergencyContactName: 'Ramesh Sharma',
          emergencyContactPhone: '9822001122',
          permanentAddress: '42, Civil Lines, Bhopal, MP',
          gender: 'Male'
        }
      });
      await tenantUser.save();
      console.log('[Seed] Tenant user created: tenant@roomrent.com (rahul_tenant) / tenant123');

      const tenantRecord = new Tenant({
        userId: tenantUser._id,
        ownerId: owner._id,
        propertyId: property._id,
        roomId: room01._id,
        fullName: 'Rahul Sharma',
        mobileNumber: '9123456780',
        email: 'tenant@roomrent.com',
        monthlyRent: room01.monthlyRent,
        securityDeposit: room01.securityDeposit,
        depositBalance: room01.securityDeposit,
        electricityRate: room01.electricityRatePerUnit,
        occupancyStatus: 'active',
        joiningDate: new Date()
      });
      await tenantRecord.save();

      room01.status = 'occupied';
      room01.currentTenantId = tenantRecord._id;
      await room01.save();
      console.log('[Seed] Authorized Tenant record created and linked to Room 01');
    } else {
      console.log('[Seed] Tenant user already exists or Room 01 missing');
    }

    console.log('[Seed] Database initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed] Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();

seedDatabase();

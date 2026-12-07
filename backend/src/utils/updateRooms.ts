import mongoose from 'mongoose';
import { ENV } from '../config/env';
import { User } from '../models/User';
import { Property } from '../models/Property';
import { Room } from '../models/Room';

export const updateRoomsInDB = async () => {
  try {
    console.log('[Update Rooms] Connecting to MongoDB at', ENV.MONGODB_URI);
    await mongoose.connect(ENV.MONGODB_URI);

    let property = await Property.findOne({ name: 'Sahu Home', isArchived: false });
    if (!property) {
      property = await Property.findOne({ isArchived: false });
    }

    if (!property) {
      console.error('[Update Rooms] No property found');
      return;
    }

    const roomDefinitions = [
      {
        roomNumber: '01',
        floor: 1,
        roomType: 'single',
        monthlyRent: 1700,
        securityDeposit: 1700,
        meterType: 'submeter',
        meterNumber: 'MTR-01',
        electricityRatePerUnit: 9,
        initialMeterReading: 100,
        currentMeterReading: 100,
        amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'],
        description: 'Comfortable single room with essential facilities for convenient everyday living.',
        images: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80']
      },
      {
        roomNumber: '02',
        floor: 1,
        roomType: 'single',
        monthlyRent: 1700,
        securityDeposit: 1700,
        meterType: 'submeter',
        meterNumber: 'MTR-02',
        electricityRatePerUnit: 9,
        initialMeterReading: 120,
        currentMeterReading: 120,
        amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'],
        description: 'Comfortable single room with essential facilities for convenient everyday living.',
        images: ['https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80']
      },
      {
        roomNumber: '03',
        floor: 1,
        roomType: 'double',
        monthlyRent: 2000,
        securityDeposit: 2000,
        meterType: 'submeter',
        meterNumber: 'MTR-03',
        electricityRatePerUnit: 9,
        initialMeterReading: 140,
        currentMeterReading: 140,
        amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'],
        description: 'Spacious double room suitable for comfortable shared living.',
        images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80']
      },
      {
        roomNumber: '04',
        floor: 2,
        roomType: 'single',
        monthlyRent: 1700,
        securityDeposit: 1700,
        meterType: 'submeter',
        meterNumber: 'MTR-04',
        electricityRatePerUnit: 9,
        initialMeterReading: 180,
        currentMeterReading: 180,
        amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'],
        description: 'Comfortable single room with essential facilities for convenient everyday living.',
        images: ['https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80']
      },
      {
        roomNumber: '05',
        floor: 2,
        roomType: 'single',
        monthlyRent: 1700,
        securityDeposit: 1700,
        meterType: 'submeter',
        meterNumber: 'MTR-05',
        electricityRatePerUnit: 9,
        initialMeterReading: 195,
        currentMeterReading: 195,
        amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'],
        description: 'Comfortable single room with essential facilities for convenient everyday living.',
        images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80']
      },
      {
        roomNumber: '06',
        floor: 2,
        roomType: 'double',
        monthlyRent: 2000,
        securityDeposit: 2000,
        meterType: 'submeter',
        meterNumber: 'MTR-06',
        electricityRatePerUnit: 9,
        initialMeterReading: 220,
        currentMeterReading: 220,
        amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'],
        description: 'Spacious double room suitable for comfortable shared living.',
        images: ['https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80']
      },
      {
        roomNumber: '07',
        floor: 2,
        roomType: 'other', // small room
        monthlyRent: 1400,
        securityDeposit: 1400,
        meterType: 'submeter',
        meterNumber: 'MTR-07',
        electricityRatePerUnit: 9,
        initialMeterReading: 90,
        currentMeterReading: 90,
        amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'],
        description: 'Compact and affordable room designed for comfortable everyday living.',
        images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80']
      }
    ];

    // Delete existing room records for this property and re-insert the actual 7 rooms
    await Room.deleteMany({ propertyId: property._id });

    for (const r of roomDefinitions) {
      await Room.create({
        propertyId: property._id,
        ownerId: property.ownerId,
        ...r,
        status: 'vacant'
      });
    }

    console.log(`[Update Rooms] Successfully updated ${roomDefinitions.length} rooms in database.`);
    process.exit(0);
  } catch (err) {
    console.error('[Update Rooms] Error updating rooms:', err);
    process.exit(1);
  }
};

updateRoomsInDB();

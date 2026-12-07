import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Property } from '../models/Property';
import { Room } from '../models/Room';
import { Enquiry } from '../models/Enquiry';
import { Notification } from '../models/Notification';

const enquirySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Please enter a valid phone number (at least 10 digits)'),
  email: z.string().email().optional().or(z.literal('')),
  propertyId: z.string().optional(),
  roomId: z.string().optional().or(z.literal('')),
  message: z.string().optional()
});

export const getPropertyData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Find primary property (e.g. Sahu Home)
    const property = await Property.findOne({ isArchived: false }).sort({ createdAt: 1 });

    if (!property) {
      res.status(404).json({ success: false, message: 'Property not found' });
      return;
    }

    // Fetch rooms for this property (safely scoped for public view)
    const rooms = await Room.find({ propertyId: property._id })
      .select('roomNumber floor roomType monthlyRent securityDeposit status amenities images description electricityRatePerUnit meterNumber')
      .sort({ floor: 1, roomNumber: 1 });

    const totalRooms = rooms.length;
    const availableRooms = rooms.filter(r => r.status === 'vacant').length;
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;

    res.status(200).json({
      success: true,
      data: {
        property: {
          _id: property._id,
          name: property.name,
          propertyType: property.propertyType,
          address: property.address,
          description: property.description,
          totalFloors: property.totalFloors,
          amenities: property.amenities,
          coverImage: property.coverImage,
          images: property.images,
          ownerDisplayName: property.ownerDisplayName,
          ownerContact: property.ownerContact
        },
        stats: {
          totalRooms,
          availableRooms,
          occupiedRooms
        },
        rooms
      }
    });
  } catch (error) {
    next(error);
  }
};

export const submitEnquiry = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validated = enquirySchema.parse(req.body);

    // Find the property
    let property;
    if (validated.propertyId) {
      property = await Property.findById(validated.propertyId);
    } else {
      property = await Property.findOne({ isArchived: false }).sort({ createdAt: 1 });
    }

    if (!property) {
      res.status(404).json({ success: false, message: 'Property not found' });
      return;
    }

    let roomNumber = '';
    if (validated.roomId) {
      const room = await Room.findById(validated.roomId);
      if (room) {
        roomNumber = room.roomNumber;
      }
    }

    const enquiry = new Enquiry({
      name: validated.name.trim(),
      phone: validated.phone.trim(),
      email: validated.email ? validated.email.trim().toLowerCase() : undefined,
      propertyId: property._id,
      roomId: validated.roomId || null,
      roomNumber: roomNumber || undefined,
      message: validated.message ? validated.message.trim() : undefined,
      status: 'new'
    });

    await enquiry.save();

    // Notify the owner
    await Notification.create({
      userId: property.ownerId,
      title: 'New Room Enquiry',
      message: `${enquiry.name} has enquired regarding ${roomNumber ? `Room ${roomNumber}` : 'a room'} at ${property.name}. Contact: ${enquiry.phone}`,
      type: 'system',
      link: '/owner'
    }).catch(err => console.error('Enquiry notification error:', err));

    res.status(201).json({
      success: true,
      message: 'Thank you for your enquiry! The property owner will contact you shortly.',
      data: {
        id: enquiry._id,
        createdAt: enquiry.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

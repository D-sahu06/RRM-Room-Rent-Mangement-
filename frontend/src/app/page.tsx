'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../lib/api';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { HeroSection } from '../components/landing/HeroSection';
import { RoomListingSection } from '../components/landing/RoomListingSection';
import { FacilitiesSection } from '../components/landing/FacilitiesSection';
import { PricingSection } from '../components/landing/PricingSection';
import { PropertyOverviewSection } from '../components/landing/PropertyOverviewSection';
import { LandingFooter } from '../components/landing/LandingFooter';
import { EnquiryModal } from '../components/landing/EnquiryModal';

// Default fallback data matching seeded Sahu Home property & 7 rooms
const defaultProperty = {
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
  amenities: [
    '24/7 Water Facility',
    'Bathroom',
    'Electricity (₹9/unit)',
    'Ventilation',
    'Two-Wheeler Parking'
  ],
  ownerDisplayName: 'Dewansh Sahu',
  ownerContact: '+91 7869135957',
  coverImage: 'https://images.unsplash.com/photo-1568605117-cd34c5db4d1d?auto=format&fit=crop&w=1200&q=80'
};

const defaultRooms = [
  { _id: '1', roomNumber: '01', floor: 1, roomType: 'single', monthlyRent: 1700, securityDeposit: 1700, status: 'vacant', electricityRatePerUnit: 9, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Comfortable single room with essential facilities for convenient everyday living.' },
  { _id: '2', roomNumber: '02', floor: 1, roomType: 'single', monthlyRent: 1700, securityDeposit: 1700, status: 'vacant', electricityRatePerUnit: 9, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Comfortable single room with essential facilities for convenient everyday living.' },
  { _id: '3', roomNumber: '03', floor: 1, roomType: 'double', monthlyRent: 2000, securityDeposit: 2000, status: 'vacant', electricityRatePerUnit: 9, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Spacious double room suitable for comfortable shared living.' },
  { _id: '4', roomNumber: '04', floor: 2, roomType: 'single', monthlyRent: 1700, securityDeposit: 1700, status: 'vacant', electricityRatePerUnit: 9, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Comfortable single room with essential facilities for convenient everyday living.' },
  { _id: '5', roomNumber: '05', floor: 2, roomType: 'single', monthlyRent: 1700, securityDeposit: 1700, status: 'vacant', electricityRatePerUnit: 9, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Comfortable single room with essential facilities for convenient everyday living.' },
  { _id: '6', roomNumber: '06', floor: 2, roomType: 'double', monthlyRent: 2000, securityDeposit: 2000, status: 'vacant', electricityRatePerUnit: 9, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Spacious double room suitable for comfortable shared living.' },
  { _id: '7', roomNumber: '07', floor: 2, roomType: 'other', monthlyRent: 1400, securityDeposit: 1400, status: 'vacant', electricityRatePerUnit: 9, amenities: ['24/7 Water Facility', 'Bathroom', 'Electricity', 'Ventilation'], description: 'Compact and affordable room designed for comfortable everyday living.' }
];

export default function LandingPage() {
  const router = useRouter();
  const [property, setProperty] = useState<any>(defaultProperty);
  const [rooms, setRooms] = useState<any[]>(defaultRooms);
  const [selectedRoom, setSelectedRoom] = useState<any | null>(null);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [enquiryRoomTarget, setEnquiryRoomTarget] = useState<any | null>(null);

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const res = await api.get('/public/property-data');
        if (res.data?.success && res.data.data) {
          if (res.data.data.property) {
            setProperty(res.data.data.property);
          }
          if (res.data.data.rooms && res.data.data.rooms.length > 0) {
            setRooms(res.data.data.rooms);
          }
        }
      } catch (err) {
        console.warn('Using local fallback property data:', err);
      }
    };

    fetchPublicData();
  }, []);

  const handleOpenEnquiry = (room?: any) => {
    setEnquiryRoomTarget(room || selectedRoom || null);
    setIsEnquiryModalOpen(true);
  };

  const handleViewIn3D = (room: any) => {
    const roomNum = String(room?.roomNumber || '').replace(/^Room\s*/i, '').trim();
    router.push(roomNum ? `/virtual-tour?room=${encodeURIComponent(roomNum)}` : '/virtual-tour');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col antialiased selection:bg-blue-600 selection:text-white">
      {/* Sticky Residential Navigation */}
      <LandingNavbar onOpenEnquiry={() => handleOpenEnquiry()} />

      <main className="flex-1">
        {/* Hero Section with Interactive 3D Property Model */}
        <HeroSection
          property={property}
          rooms={rooms}
          selectedRoom={selectedRoom}
          onSelectRoom={setSelectedRoom}
          onOpenEnquiry={handleOpenEnquiry}
        />

        {/* Room Gallery & Availability */}
        <RoomListingSection
          rooms={rooms}
          onSelectRoom={handleViewIn3D}
          onOpenEnquiry={handleOpenEnquiry}
        />

        {/* Resident Facilities Section */}
        <FacilitiesSection />

        {/* Transparent Pricing Section */}
        <PricingSection
          rooms={rooms}
          onOpenEnquiry={handleOpenEnquiry}
        />

        {/* Property Overview & Location */}
        <PropertyOverviewSection
          property={property}
          onOpenEnquiry={() => handleOpenEnquiry()}
        />
      </main>

      {/* Footer & Direct Contact Banner */}
      <LandingFooter
        property={property}
        onOpenEnquiry={() => handleOpenEnquiry()}
      />

      {/* Interactive Visitor Room Enquiry Modal */}
      <EnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        selectedRoom={enquiryRoomTarget}
        rooms={rooms}
        property={property}
      />
    </div>
  );
}

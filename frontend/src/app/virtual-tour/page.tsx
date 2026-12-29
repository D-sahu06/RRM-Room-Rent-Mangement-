'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import api from '../../lib/api';
import { Property3DViewer } from '../../components/landing/Property3DViewer';
import { EnquiryModal } from '../../components/landing/EnquiryModal';

const defaultProperty = {
  name: 'Sahu Home',
  propertyType: 'house',
  address: {
    building: '285/3',
    locality: 'Kushwah Shree Nagar',
    city: 'Indore',
    state: 'Madhya Pradesh',
    pinCode: '452015'
  },
  ownerDisplayName: 'Dewansh Sahu',
  ownerContact: '+91 7869135957'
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

const normalizeRoomNumber = (num: string | null) => {
  if (!num) return '';
  return String(num).replace(/^Room\s*/i, '').trim().padStart(2, '0');
};

function VirtualTourContent() {
  const searchParams = useSearchParams();
  const requestedRoom = normalizeRoomNumber(searchParams.get('room'));

  const [property, setProperty] = useState<any>(defaultProperty);
  const [rooms, setRooms] = useState<any[]>(defaultRooms);
  const [selectedRoom, setSelectedRoom] = useState<any | null>(null);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [enquiryRoomTarget, setEnquiryRoomTarget] = useState<any | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/public/property-data');
        if (res.data?.success && res.data.data) {
          if (res.data.data.property) {
            setProperty(res.data.data.property);
          }
          if (res.data.data.rooms && res.data.data.rooms.length > 0) {
            const normalized = res.data.data.rooms.map((r: any) => ({
              ...r,
              roomNumber: normalizeRoomNumber(r.roomNumber)
            }));
            setRooms(normalized);
            if (requestedRoom) {
              const match = normalized.find((r: any) => r.roomNumber === requestedRoom);
              if (match) setSelectedRoom(match);
            }
            return;
          }
        }
      } catch (err) {
        console.warn('Using fallback property data for virtual tour:', err);
      }

      if (requestedRoom) {
        const fallbackMatch = defaultRooms.find((r) => r.roomNumber === requestedRoom);
        if (fallbackMatch) setSelectedRoom(fallbackMatch);
      }
    };

    fetchData();
  }, [requestedRoom]);

  const handleOpenEnquiry = (room?: any) => {
    setEnquiryRoomTarget(room || selectedRoom || null);
    setIsEnquiryModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Compact Header */}
      <header className="h-16 px-4 sm:px-6 bg-white border-b border-slate-200/80 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Link
            href="/#rooms"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Rooms</span>
          </Link>
          <div className="hidden sm:block">
            <h1 className="text-sm font-extrabold text-navy-800 leading-tight">
              {property?.name || 'Sahu Home'} • Virtual 3D Tour
            </h1>
            <p className="text-[11px] text-slate-500">
              Drag to rotate • Click any room to inspect details &amp; pricing
            </p>
          </div>
        </div>

        <button
          onClick={() => handleOpenEnquiry()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-colors"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Enquire Now</span>
        </button>
      </header>

      {/* Fullscreen Interactive 3D Tour */}
      <main className="flex-1 p-3 sm:p-5">
        <Property3DViewer
          rooms={rooms}
          selectedRoom={selectedRoom}
          onSelectRoom={setSelectedRoom}
          onOpenEnquiry={handleOpenEnquiry}
          heightClassName="h-[calc(100vh-104px)] min-h-[520px]"
        />
      </main>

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

export default function VirtualTourPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-semibold text-slate-500">
          Loading Virtual 3D Tour...
        </div>
      }
    >
      <VirtualTourContent />
    </Suspense>
  );
}

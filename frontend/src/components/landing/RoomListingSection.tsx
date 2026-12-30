'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../../lib/utils';
import { Zap, ArrowRight, Eye } from 'lucide-react';

interface RoomListingSectionProps {
  rooms: any[];
  onSelectRoom: (room: any) => void;
  onOpenEnquiry: (room: any) => void;
}

export const RoomListingSection: React.FC<RoomListingSectionProps> = ({
  rooms,
  onSelectRoom,
  onOpenEnquiry
}) => {
  const [filter, setFilter] = useState<'all' | 'vacant' | 'occupied'>('all');

  // Hardcoded or dynamic room catalog with actual details
  const actualRoomCatalog: Record<string, { type: string; rent: number; desc: string; photo: string }> = {
    '01': {
      type: 'Single Room',
      rent: 1700,
      desc: 'Comfortable single room with essential facilities for convenient everyday living.',
      photo: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80'
    },
    '02': {
      type: 'Single Room',
      rent: 1700,
      desc: 'Comfortable single room with essential facilities for convenient everyday living.',
      photo: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80'
    },
    '03': {
      type: 'Double Room',
      rent: 2000,
      desc: 'Spacious double room suitable for comfortable shared living.',
      photo: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80'
    },
    '04': {
      type: 'Single Room',
      rent: 1700,
      desc: 'Comfortable single room with essential facilities for convenient everyday living.',
      photo: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80'
    },
    '05': {
      type: 'Single Room',
      rent: 1700,
      desc: 'Comfortable single room with essential facilities for convenient everyday living.',
      photo: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
    },
    '06': {
      type: 'Double Room',
      rent: 2000,
      desc: 'Spacious double room suitable for comfortable shared living.',
      photo: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80'
    },
    '07': {
      type: 'Small Room',
      rent: 1400,
      desc: 'Compact and affordable room designed for comfortable everyday living.',
      photo: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80'
    }
  };

  // Helper to format room number to 2 digits (e.g., '1' -> '01', '101' -> '01')
  const normalizeRoomNumber = (num: string): string => {
    const clean = String(num).replace(/^Room\s*/i, '').trim();
    if (actualRoomCatalog[clean]) return clean;
    if (clean === '1' || clean === '101') return '01';
    if (clean === '2' || clean === '102') return '02';
    if (clean === '3' || clean === '103') return '03';
    if (clean === '4' || clean === '201') return '04';
    if (clean === '5' || clean === '202') return '05';
    if (clean === '6' || clean === '203') return '06';
    if (clean === '7' || clean === '204') return '07';
    return clean.padStart(2, '0');
  };

  // Map incoming rooms from backend and ensure dynamic availability is preserved
  const displayRooms = (rooms && rooms.length > 0 ? rooms : ['01', '02', '03', '04', '05', '06', '07'].map(num => ({
    roomNumber: num,
    status: 'vacant'
  }))).map(r => {
    const normNum = normalizeRoomNumber(r.roomNumber || '01');
    const catalog = actualRoomCatalog[normNum] || actualRoomCatalog['01'];

    return {
      ...r,
      roomNumber: normNum,
      displayTitle: `Room ${normNum}`,
      roomType: catalog.type,
      monthlyRent: catalog.rent,
      electricityRatePerUnit: 9,
      description: catalog.desc,
      photoUrl: r.images && r.images.length > 0 ? r.images[0] : catalog.photo,
      status: r.status || 'vacant'
    };
  }).sort((a, b) => a.roomNumber.localeCompare(b.roomNumber));

  const filteredRooms = displayRooms.filter(room => {
    if (filter === 'all') return true;
    return room.status === filter;
  });

  const renderRoomCard = (room: any, keyPrefix: string) => {
    const isAvailable = room.status === 'vacant';

    return (
      <div
        key={`${keyPrefix}-${room.roomNumber}`}
        className="w-[82vw] max-w-[320px] sm:w-[360px] md:w-[380px] shrink-0 bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 overflow-hidden flex flex-col justify-between group"
      >
        <div>
          {/* Room Image Container */}
          <div className="relative h-56 bg-slate-100 overflow-hidden">
            <img
              src={room.photoUrl}
              alt={room.displayTitle}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />

            {/* Gradient Overlay for badges */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-black/20" />

            {/* Room Number Badge */}
            <div className="absolute top-4 left-4">
              <span className="px-3.5 py-1 rounded-full text-xs font-extrabold bg-navy-800/90 text-white backdrop-blur-md border border-navy-700/80 shadow-md">
                {room.displayTitle}
              </span>
            </div>

            {/* Availability Badge */}
            <div className="absolute top-4 right-4">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md shadow-md flex items-center gap-1.5 ${
                  isAvailable
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800/80 text-slate-200'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-white animate-pulse' : 'bg-slate-400'}`} />
                {isAvailable ? 'Available' : 'Occupied'}
              </span>
            </div>

            {/* Room Type Tag */}
            <div className="absolute bottom-3 left-4 text-white">
              <span className="text-xs font-semibold opacity-95 block">
                {room.roomType}
              </span>
            </div>
          </div>

          {/* Room Details Body */}
          <div className="p-6">
            {/* Price and Submeter Rate */}
            <div className="flex items-baseline justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Monthly Rent
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-navy-800">
                    {formatCurrency(room.monthlyRent)}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">/ month</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 block font-medium">Electricity</span>
                <span className="text-xs font-bold text-amber-600 flex items-center gap-1 justify-end">
                  <Zap className="w-3.5 h-3.5 fill-amber-500" /> ₹9/unit
                </span>
              </div>
            </div>

            {/* Description based on room type */}
            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4 min-h-[32px]">
              {room.description}
            </p>

            {/* Continuous Moving Facilities Marquee */}
            <div className="mb-2">
              <div className="relative w-full overflow-hidden py-1.5 rounded-xl bg-slate-50/90 border border-slate-100/90">
                {/* Soft Edge Fade Gradients */}
                <div className="absolute left-0 top-0 bottom-0 w-5 bg-gradient-to-r from-slate-50 to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-5 bg-gradient-to-l from-slate-50 to-transparent z-10 pointer-events-none" />

                {/* Infinite Horizontal Running Marquee */}
                <div className="animate-facilities-marquee flex items-center whitespace-nowrap">
                  {/* Segment 1 */}
                  <div className="flex items-center gap-2.5 pr-2.5 text-[11px] font-medium text-slate-700 select-none">
                    <span className="flex items-center gap-1">
                      <span>💧</span> 24/7 Water Facility
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="flex items-center gap-1">
                      <span>🚿</span> Bathroom
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="flex items-center gap-1">
                      <span>⚡</span> Electricity
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="flex items-center gap-1">
                      <span>🌬</span> Ventilation
                    </span>
                    <span className="text-slate-300">·</span>
                  </div>

                  {/* Segment 2 (Duplicate for continuous seamless loop without gap) */}
                  <div className="flex items-center gap-2.5 pr-2.5 text-[11px] font-medium text-slate-700 select-none" aria-hidden="true">
                    <span className="flex items-center gap-1">
                      <span>💧</span> 24/7 Water Facility
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="flex items-center gap-1">
                      <span>🚿</span> Bathroom
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="flex items-center gap-1">
                      <span>⚡</span> Electricity
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="flex items-center gap-1">
                      <span>🌬</span> Ventilation
                    </span>
                    <span className="text-slate-300">·</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card Action Buttons */}
        <div className="p-6 pt-0 flex items-center gap-2">
          <button
            onClick={() => onSelectRoom(room)}
            className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View in 3D</span>
          </button>

          <button
            onClick={() => onOpenEnquiry(room)}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 ${
              isAvailable
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
                : 'bg-navy-800 hover:bg-navy-900 text-white'
            }`}
          >
            <span>{isAvailable ? 'Enquire Now' : 'Check Upcoming'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <section id="rooms" className="py-16 sm:py-24 bg-white border-t border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              Accommodation Overview
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-800 tracking-tight mt-3">
              Explore Our Rental Rooms
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-xl">
              Each room in Sahu Home is individually metered at ₹9/unit, cleanly maintained, and fitted with essential facilities for convenient everyday living.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 self-start md:self-auto max-w-full">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filter === 'all'
                  ? 'bg-navy-800 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-800'
              }`}
            >
              All Rooms ({displayRooms.length})
            </button>
            <button
              onClick={() => setFilter('vacant')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                filter === 'vacant'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-emerald-700 hover:text-emerald-800'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Available ({displayRooms.filter(r => r.status === 'vacant').length})</span>
            </button>
            <button
              onClick={() => setFilter('occupied')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filter === 'occupied'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-800'
              }`}
            >
              Occupied ({displayRooms.filter(r => r.status === 'occupied').length})
            </button>
          </div>
        </div>

        {/* Single Horizontal Flex Row with Infinite Continuous Marquee - Matching Landing Page Borders */}
        {filteredRooms.length === 0 ? (
          <div className="text-center py-16 text-slate-500 font-medium">
            No rooms match the selected filter.
          </div>
        ) : (
          <div className="relative w-full overflow-hidden py-6">
            {/* Marquee Track: display flex row moving continuously right to left */}
            <div className="animate-room-cards-marquee flex items-stretch">
              {/* Set 1: Original 7 Room Cards */}
              <div className="flex items-stretch gap-8 pr-8 shrink-0">
                {filteredRooms.map((room) => renderRoomCard(room, 'orig'))}
              </div>

              {/* Set 2: Duplicate 7 Room Cards for Seamless Infinite Loop */}
              <div className="flex items-stretch gap-8 pr-8 shrink-0" aria-hidden="true">
                {filteredRooms.map((room) => renderRoomCard(room, 'dup'))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

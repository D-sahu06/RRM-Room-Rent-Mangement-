'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, MapPin, KeyRound, CheckCircle2 } from 'lucide-react';
import { Property3DViewer } from './Property3DViewer';

interface HeroSectionProps {
  property: any | null;
  rooms: any[];
  selectedRoom: any | null;
  onSelectRoom: (room: any) => void;
  onOpenEnquiry: (room?: any) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  property,
  rooms,
  selectedRoom,
  onSelectRoom,
  onOpenEnquiry
}) => {
  const propertyName = property?.name || 'Sahu Home';
  const availableCount = rooms.filter(r => r.status === 'vacant').length;
  const totalCount = rooms.length || 7;
  const startingRent = rooms.length > 0 ? Math.min(...rooms.map(r => Number(r.monthlyRent) || 1400)) : 1400;
  const locationLabel = property?.address?.locality && property?.address?.city
    ? `${property.address.locality}, ${property.address.city}`
    : 'Kushwah Shree Nagar, Indore';

  return (
    <section id="home" className="relative pt-20 pb-12 sm:pt-24 sm:pb-16 lg:pt-32 lg:pb-24 overflow-hidden">
      {/* Background radial ambient lights */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[850px] h-[400px] sm:h-[550px] bg-gradient-to-b from-blue-100/50 via-indigo-50/30 to-transparent blur-3xl -z-10 rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-8 items-center">
          {/* Left Column: Headlines & Residential Actions (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-5 text-center lg:text-left"
          >
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-blue-700 text-[11px] sm:text-xs font-bold mb-5 sm:mb-6 shadow-sm max-w-full">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
              <span className="truncate">Independent Rental Property • {locationLabel}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-black text-navy-800 tracking-tight leading-[1.12] mb-5 sm:mb-6">
              Your Comfort. <br />
              <span className="text-blue-600">Your Space.</span> <br />
              Your Home.
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed mb-7 sm:mb-8 max-w-xl mx-auto lg:mx-0">
              Affordable rooms, essential facilities and a comfortable living environment—all in one place.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-3.5 mb-8 sm:mb-10">
              <a
                href="#rooms"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-2xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-200 transform hover:-translate-y-0.5"
              >
                <span>Explore Our Rooms</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#pricing"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-2xl text-xs font-bold bg-white text-navy-800 hover:bg-slate-50 border border-slate-200 shadow-sm transition-all duration-200"
              >
                <span>Check Availability</span>
              </a>
            </div>

            {/* Quick Live Property Facts */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-5 sm:pt-6 border-t border-slate-200/80 max-w-md mx-auto lg:mx-0 text-left">
              <div className="p-2 sm:p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                <span className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase block">Total Rooms</span>
                <span className="text-base sm:text-xl font-extrabold text-navy-800">{totalCount} Rooms</span>
              </div>
              <div className="p-2 sm:p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/60 shadow-xs">
                <span className="text-[9px] sm:text-[10px] text-emerald-700 font-bold uppercase block">Available</span>
                <span className="text-base sm:text-xl font-extrabold text-emerald-700">{availableCount} Ready</span>
              </div>
              <div className="p-2 sm:p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                <span className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase block">Starting At</span>
                <span className="text-base sm:text-xl font-extrabold text-blue-600">₹{startingRent.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive 3D Property Model (7 cols) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
            className="lg:col-span-7 flex flex-col items-center"
          >
            <Property3DViewer
              rooms={rooms}
              selectedRoom={selectedRoom}
              onSelectRoom={onSelectRoom}
              onOpenEnquiry={onOpenEnquiry}
            />
            <p className="text-[11px] text-slate-400 mt-2 text-center">
              💡 Drag with mouse/touch to rotate building • Click any room to view details & pricing
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, User, Building, Compass, Navigation, ShieldCheck } from 'lucide-react';

interface PropertyOverviewSectionProps {
  property: any | null;
  onOpenEnquiry: () => void;
}

export const PropertyOverviewSection: React.FC<PropertyOverviewSectionProps> = ({
  property,
  onOpenEnquiry
}) => {
  const propertyName = property?.name || 'Sahu Home';
  const ownerName = property?.ownerDisplayName || 'Dewansh Sahu';
  const ownerContact = property?.ownerContact || '+91 7869135957';
  const locality = property?.address?.locality || 'Kushwah Shree Nagar';
  const city = property?.address?.city || 'Indore';
  const state = property?.address?.state || 'Madhya Pradesh';
  const fullAddress = property?.address
    ? `${property.address.building ? property.address.building + ', ' : ''}${locality}, ${city}, ${state} - ${property.address.pinCode || '452001'}`
    : 'Sahu Home, 285/3, Kushwah Shree Nagar, Indore (M.P) - 452001';

  const galleryImages = [
     'https://tse2.mm.bing.net/th/id/OIP.6NLV16bzAw5tAwKdmk8JmgHaE8?r=0&pid=Api&h=220&P=0',
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80'
  ];

  return (
    <section id="location" className="py-24 bg-slate-50/70 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            Property Location & Profile
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-800 tracking-tight mt-3 mb-4">
            About {propertyName}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Strategically located in {locality}, {city}—a safe, clean, and highly accessible residential sector.
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
          {galleryImages.map((img, i) => (
            <div
              key={i}
              className="relative h-48 sm:h-56 rounded-3xl overflow-hidden shadow-sm border border-slate-200 group"
            >
              <img
                src={img}
                alt={`${propertyName} View ${i + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          ))}
        </div>

        {/* Info & Map Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Details Card (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 border border-slate-200/90 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-navy-800 text-white">
                  Independent Residential Home
                </span>
                <span className="text-xs text-slate-400 font-semibold">• 7 Rooms Total</span>
              </div>

              <h3 className="text-2xl font-bold text-navy-800 mb-3">
                Comfortable Living in {locality}, {city}
              </h3>

              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {property?.description ||
                  `Sahu Home is an independent 2-story residential property situated in ${locality}, ${city}. The premises offer 7 comfortable, well-ventilated rooms with dedicated digital submeters (₹9/unit), 24/7 water supply, clean bathrooms, and parking in a secure, quiet environment.`}
              </p>

              <div className="space-y-4 pt-4 border-t border-slate-100 text-xs sm:text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Full Address
                    </span>
                    <span className="font-semibold text-slate-800">{fullAddress}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Property Owner
                    </span>
                    <span className="font-semibold text-slate-800">{ownerName}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Direct Contact & WhatsApp
                    </span>
                    <span className="font-semibold text-slate-800">{ownerContact}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Verified Direct Landlord Property</span>
              </div>
              <button
                onClick={onOpenEnquiry}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-colors"
              >
                Schedule a Visit
              </button>
            </div>
          </div>

          {/* Right Map Preview Card (5 cols) */}
          <div className="lg:col-span-5 bg-navy-800 text-white rounded-3xl p-8 shadow-md flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  Location Highlights
                </span>
                <Compass className="w-5 h-5 text-blue-400 animate-spin-slow" />
              </div>

              <h4 className="text-xl font-bold mb-4">Kushwah Shree Nagar, Indore</h4>

              <div className="space-y-3 text-xs text-slate-300 mb-6">
                <div className="flex items-center justify-between p-3 rounded-xl bg-navy-900/60 border border-navy-700">
                  <span>Indore Railway Station</span>
                  <span className="font-bold text-white">~ 6 km</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-navy-900/60 border border-navy-700">
                  <span>Rajwada</span>
                  <span className="font-bold text-white">~ 5 km</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-navy-900/60 border border-navy-700">
                  <span>Daily Markets & Medical Stores</span>
                  <span className="font-bold text-white">200 meters</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-navy-900/60 border border-navy-700">
                  <span>Bus & Auto Stand</span>
                  <span className="font-bold text-white">350 meters</span>
                </div>
              </div>
            </div>

            <div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Civil Lines Raipur Chhattisgarh')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-xs font-bold bg-white text-navy-800 hover:bg-slate-100 shadow-md transition-colors"
              >
                <Navigation className="w-4 h-4 text-blue-600" />
                <span>Open in Google Maps</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

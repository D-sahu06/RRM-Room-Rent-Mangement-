'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../../lib/utils';
import { Check, Zap, Shield, ArrowRight, Sparkles, KeyRound } from 'lucide-react';

interface PricingSectionProps {
  rooms: any[];
  onOpenEnquiry: (room?: any) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ rooms, onOpenEnquiry }) => {
  // Group rooms into tiers for transparent comparison
  const tiers = [
    {
      type: 'Single Room',
      subtitle: 'Rooms 01, 02, 04, 05',
      priceRange: '₹1,700',
      deposit: '₹1,700 (1 Month Rent)',
      idealFor: 'Working Professionals / Students',
      features: [
        'Comfortable single room with essential facilities',
        '24/7 Water Facility',
        'Bathroom Facility',
        'Dedicated Digital Submeter (₹9/unit)',
        'Clean Natural Air Ventilation',
        'Zero Brokerage / Direct Owner'
      ],
      matchingRooms: rooms.filter(r => r.roomType === 'single' || ['01', '02', '04', '05', '1', '2', '4', '5'].includes(String(r.roomNumber).trim())),
      popular: true
    },
    {
      type: 'Double Room',
      subtitle: 'Rooms 03, 06',
      priceRange: '₹2,000',
      deposit: '₹2,000 (1 Month Rent)',
      idealFor: '2 Friends / Working Colleagues',
      features: [
        'Spacious double room for shared comfortable living',
        '24/7 Water Facility',
        'Bathroom Facility',
        'Dedicated Digital Submeter (₹9/unit)',
        'Natural Air Ventilation & Natural Daylight',
        'Zero Brokerage / Direct Owner'
      ],
      matchingRooms: rooms.filter(r => r.roomType === 'double' || ['03', '06', '3', '6'].includes(String(r.roomNumber).trim())),
      popular: false
    },
    {
      type: 'Small Room',
      subtitle: 'Room 07',
      priceRange: '₹1,400',
      deposit: '₹1,400 (1 Month Rent)',
      idealFor: 'Budget-Conscious Individuals',
      features: [
        'Compact and affordable room for everyday living',
        '24/7 Water Facility',
        'Bathroom Facility',
        'Dedicated Digital Submeter (₹9/unit)',
        'Natural Air Ventilation',
        'Zero Brokerage / Direct Owner'
      ],
      matchingRooms: rooms.filter(r => r.roomType === 'other' || r.roomType === 'small' || r.roomType === 'shared' || ['07', '7'].includes(String(r.roomNumber).trim())),
      popular: false
    }
  ];

  return (
    <section id="pricing" className="py-16 sm:py-24 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            Clear & Honest Pricing
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-800 tracking-tight mt-3 mb-4">
            Transparent Monthly Rent & Terms
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            No broker commissions, no surprise maintenance fees. What you see is what you pay.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {tiers.map((tier, idx) => {
            const availableCount = tier.matchingRooms.filter(r => r.status === 'vacant').length;

            return (
              <motion.div
                key={tier.type}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className={`relative bg-white rounded-3xl p-5 sm:p-8 border flex flex-col justify-between transition-all duration-300 ${
                  tier.popular
                    ? 'border-blue-600 shadow-xl shadow-blue-500/10 ring-2 ring-blue-600/10'
                    : 'border-slate-200/90 shadow-sm hover:shadow-lg'
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="px-3.5 py-1 rounded-full text-[11px] font-extrabold bg-blue-600 text-white shadow-sm flex items-center gap-1 uppercase tracking-wider">
                      <Sparkles className="w-3 h-3" /> Most Popular
                    </span>
                  </div>
                )}

                <div>
                  {/* Category & Availability */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500">{tier.idealFor}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        availableCount > 0
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {availableCount > 0 ? `${availableCount} Available` : 'Currently Full'}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-navy-800 mb-1 leading-tight">
                    {tier.type}
                  </h3>
                  {tier.subtitle && (
                    <span className="text-xs text-blue-600 font-semibold block mb-2">
                      {tier.subtitle}
                    </span>
                  )}

                  {/* Price */}
                  <div className="py-4 border-y border-slate-100 my-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-black text-navy-800 tracking-tight">
                        {tier.priceRange}
                      </span>
                      <span className="text-xs text-slate-500 font-semibold">/ month</span>
                    </div>
                    <div className="mt-2 space-y-1 text-xs text-slate-500">
                      <div>
                        <strong>Security Deposit:</strong> {tier.deposit}
                      </div>
                      <div className="flex items-center gap-1 text-amber-600 font-medium">
                        <Zap className="w-3.5 h-3.5 fill-amber-500" />
                        <span>Electricity: ₹9/unit as per submeter</span>
                      </div>
                    </div>
                  </div>

                  {/* Feature Checklist */}
                  <div className="space-y-3 mb-8">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Package Inclusions
                    </span>
                    {tier.features.map(f => (
                      <div key={f} className="flex items-start gap-2.5 text-xs text-slate-700">
                        <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                        <span className="leading-snug">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Enquire CTA */}
                <div>
                  <button
                    onClick={() => {
                      const firstVacant = tier.matchingRooms.find(r => r.status === 'vacant');
                      onOpenEnquiry(firstVacant || tier.matchingRooms[0]);
                    }}
                    className={`w-full py-3.5 px-4 rounded-2xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 ${
                      tier.popular
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25'
                        : 'bg-navy-800 hover:bg-navy-900 text-white'
                    }`}
                  >
                    <span>Enquire for this Category</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

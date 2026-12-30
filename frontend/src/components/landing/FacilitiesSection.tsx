'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Droplets,
  Bath,
  Zap,
  Wind,
  Bike,
  ShoppingBag
} from 'lucide-react';

const facilities = [
  {
    icon: Droplets,
    title: '24/7 Water Facility',
    description: 'Continuous fresh water supply backed by overhead water storage tanks, ensuring complete availability for daily household routines.',
    color: 'text-blue-600 bg-blue-50 border-blue-100',
  },
  {
    icon: Bath,
    title: 'Bathroom Facility',
    description: 'Clean, hygienic, well-maintained bathroom facilities with regular sanitation and dedicated plumbing.',
    color: 'text-teal-600 bg-teal-50 border-teal-100',
  },
  {
    icon: Zap,
    title: 'Electricity (₹9/unit Submeter)',
    description: 'Each room is equipped with an independent digital submeter. Transparent billing at ₹9/unit—pay only for what you consume.',
    color: 'text-amber-600 bg-amber-50 border-amber-100',
  },
  {
    icon: Wind,
    title: 'Ventilation & Natural Air',
    description: 'High ceilings, wide windows, and cross-ventilation designed to provide plenty of fresh air and natural daylight throughout the day.',
    color: 'text-sky-600 bg-sky-50 border-sky-100',
  },
  {
    icon: Bike,
    title: 'Dedicated Two-Wheeler Parking',
    description: 'Spacious and secure parking space inside the residential premises for your bikes and scooters.',
    color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
  },
  {
    icon: ShoppingBag,
    title: 'Neighborhood & Market Access',
    description: 'Grocery stores, pharmacies, daily essentials, and local transit within easy 3–5 minutes walking distance.',
    color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  },
];

export const FacilitiesSection: React.FC = () => {
  return (
    <section id="facilities" className="py-16 sm:py-24 bg-slate-50/70 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            Resident Amenities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-800 tracking-tight mt-3 mb-4">
            Essential Facilities for Easy Living
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Every facility listed is genuinely installed and operational at Sahu Home to make daily living hassle-free.
          </p>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facilities.map((facility, idx) => {
            const Icon = facility.icon;
            return (
              <motion.div
                key={facility.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 border ${facility.color} transition-transform duration-200 group-hover:scale-105`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-navy-800 mb-2 group-hover:text-blue-600 transition-colors">
                    {facility.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {facility.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

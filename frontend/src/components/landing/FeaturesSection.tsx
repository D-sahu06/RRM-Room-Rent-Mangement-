'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Building,
  KeyRound,
  Users,
  CreditCard,
  Zap,
  QrCode,
  History,
  ShieldCheck,
  MessageSquareWarning,
  Wrench,
  CheckCircle2
} from 'lucide-react';

const features = [
  {
    icon: Building,
    title: 'Property Management',
    description: 'Create and organize properties like Sahu Home with full address, photo galleries, amenities, and owner contact details.',
    color: 'text-blue-600 bg-blue-50 border-blue-100',
  },
  {
    icon: KeyRound,
    title: 'Room Management',
    description: 'Track room numbers, floors, single/double types, vacancy status, amenities, and submeter assignments with ease.',
    color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
  },
  {
    icon: Users,
    title: 'Tenant Allotment',
    description: 'Structured tenant intake workflow with photo ID, emergency contacts, agreement dates, and automated occupancy updates.',
    color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  },
  {
    icon: CreditCard,
    title: 'Rent Tracking',
    description: 'Automatic monthly billing, due date tracking, partial payments, discount/late fee adjustments, and clear payment status.',
    color: 'text-sky-600 bg-sky-50 border-sky-100',
  },
  {
    icon: Zap,
    title: 'Electricity Billing',
    description: 'Accurate submeter readings per room: automatically computes units consumed multiplied by rate per unit without calculation mistakes.',
    color: 'text-amber-600 bg-amber-50 border-amber-100',
  },
  {
    icon: QrCode,
    title: 'Personal UPI QR Payments',
    description: 'Display your personal UPI QR code to tenants; they scan, pay externally in their UPI app, and submit their UTR for your manual verification.',
    color: 'text-purple-600 bg-purple-50 border-purple-100',
  },
  {
    icon: History,
    title: 'Payment History & Receipts',
    description: 'Every verified payment generates a professional, printable receipt with unique receipt number, room number, and remaining balance.',
    color: 'text-teal-600 bg-teal-50 border-teal-100',
  },
  {
    icon: ShieldCheck,
    title: 'Document Verification',
    description: 'Secure, private storage for Aadhaar cards, police verification documents, and rental agreements with verification status workflow.',
    color: 'text-rose-600 bg-rose-50 border-rose-100',
  },
  {
    icon: MessageSquareWarning,
    title: 'Complaints System',
    description: 'Strict tenant privacy: tenants report disturbances or cleanliness issues without exposing their identity to other tenants.',
    color: 'text-orange-600 bg-orange-50 border-orange-100',
  },
  {
    icon: Wrench,
    title: 'Maintenance Tracking',
    description: 'Manage plumbing, electrical, and furniture repair requests with photo evidence, technician assignments, and cost tracking.',
    color: 'text-cyan-600 bg-cyan-50 border-cyan-100',
  },
];

export const FeaturesSection: React.FC = () => {
  return (
    <section id="features" className="py-20 bg-slate-50/60 border-y border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            Comprehensive Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-800 tracking-tight mt-3 mb-4">
            Everything You Need to Manage Rental Properties
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            Built from the ground up for personal rental management. Simple, dependable, and packed with practical tools.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 border ${feature.color} transition-transform duration-200 group-hover:scale-105`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-navy-800 mb-2 group-hover:text-blue-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {feature.description}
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

'use client';

import React from 'react';
import Link from 'next/link';
import { Logo } from '../brand/Logo';
import { Phone, MapPin, Mail, ShieldCheck, ArrowRight } from 'lucide-react';

interface LandingFooterProps {
  property: any | null;
  onOpenEnquiry: () => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({ property, onOpenEnquiry }) => {
  const propertyName = property?.name || 'Sahu Home';
  const ownerName = property?.ownerDisplayName || 'Shivcharan Sahu';
  const ownerContact = property?.ownerContact || '+91 7869135957';
  const address = property?.address
    ? `${property.address.building}, ${property.address.locality}, ${property.address.city}, ${property.address.state} - ${property.address.pinCode}`
    : 'Sahu Home, 285/3, Kushwah Shree Nagar, Indore - 452001';

  return (
    <>
      {/* Call To Action Banner: Schedule an in-person physical inspection */}
      <section id="contact" className="py-14 sm:py-20 bg-navy-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-blue-400 bg-navy-700/80 px-3.5 py-1.5 rounded-full border border-navy-600 inline-block mb-4">
            Visit In Person
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Looking for a Room at {propertyName}?
          </h2>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
            Come by for an in-person tour, check out the room natural ventilation, facilities and talk directly with the owner.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onOpenEnquiry}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-blue-500/25 transition-all duration-200"
            >
              <span>Enquire Now / Request Visit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={`tel:${ownerContact.replace(/\s+/g, '')}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl text-xs font-bold bg-navy-700 text-slate-200 hover:bg-navy-600 border border-navy-600 transition-colors"
            >
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>Call Landlord: {ownerContact}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main Footer */}
      <footer className="bg-navy-900 text-slate-400 py-14 border-t border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            {/* Column 1: Property Identity */}
            <div className="md:col-span-2">
              <Logo variant="dark" size="md" href="#home" />
              <p className="mt-4 text-xs sm:text-sm text-slate-400 max-w-sm leading-relaxed">
                A peaceful, secure residential rental home located in Indore. Offering comfortable single, double, and shared rooms with transparent submeter electricity and essential living amenities.
              </p>
              <div className="flex items-center gap-2 mt-4 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Private Landlord Property • Zero Brokerage</span>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">
                Quick Navigation
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                <li>
                  <a href="#home" className="hover:text-blue-400 transition-colors">Home & 3D Tour</a>
                </li>
                <li>
                  <a href="#rooms" className="hover:text-blue-400 transition-colors">Room Gallery & Availability</a>
                </li>
                <li>
                  <a href="#facilities" className="hover:text-blue-400 transition-colors">Resident Facilities</a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-blue-400 transition-colors">Transparent Pricing</a>
                </li>
                <li>
                  <a href="#location" className="hover:text-blue-400 transition-colors">Location & Neighborhood</a>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact & Address */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">
                Property Address
              </h4>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-3">
                <strong className="text-slate-200">{propertyName}</strong><br />
                {address}
              </p>
              <div className="space-y-1 text-xs text-slate-400">
                <div>
                  <strong>Owner:</strong> <span className="text-slate-300">{ownerName}</span>
                </div>
                <div>
                  <strong>Contact:</strong> <span className="text-slate-300">{ownerContact}</span>
                </div>
                <div className="pt-2">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-400 hover:text-blue-300"
                  >
                    <span>Tenant & Owner Sign In →</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>© {new Date().getFullYear()} {propertyName}. All rights reserved.</p>
            <p>
              Managed personally by {ownerName} • Kushwah Shree Nagar, Indore.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Logo } from '../brand/Logo';
import { Menu, X, ArrowRight, UserCheck, Phone, Languages } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

interface LandingNavbarProps {
  onOpenEnquiry: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({ onOpenEnquiry }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const { isHindi, toggleLanguage } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: isHindi ? 'होम' : 'Home', href: '#home' },
    { name: isHindi ? 'कमरे' : 'Rooms', href: '#rooms' },
    { name: isHindi ? 'सुविधाएं' : 'Facilities', href: '#facilities' },
    { name: isHindi ? 'किराया व दरें' : 'Rent & Pricing', href: '#pricing' },
    { name: isHindi ? 'स्थान' : 'Location', href: '#location' },
    { name: isHindi ? 'संपर्क' : 'Contact', href: '#contact' },
  ];

  const getDashboardLink = () => {
    if (!user) return '/dashboard';
    if (user.role === 'superadmin') return '/admin';
    if (user.role === 'owner') return '/owner';
    return '/tenant';
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-xl py-3 border-b border-slate-200/80 shadow-sm'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo with Residential Branding */}
          <div className="flex items-center gap-3">
            <Logo size="md" href="#home" />
            <span className="hidden lg:inline-block text-[11px] font-semibold text-slate-400 pl-2 border-l border-slate-200">
              Indore
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-blue-600 transition-colors duration-150 whitespace-nowrap"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2.5 xl:gap-3 flex-shrink-0">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200/80 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors shadow-sm"
              title={isHindi ? 'Switch to English' : 'हिन्दी में बदलें'}
            >
              <Languages className="w-3.5 h-3.5 text-blue-600" />
              <span>{isHindi ? '🇮🇳 हिन्दी' : '🇬🇧 English'}</span>
            </button>

            {/* Quick Enquiry Button */}
            <button
              onClick={onOpenEnquiry}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/60 transition-colors"
            >
              {isHindi ? 'कमरा इन्क्वायरी' : 'Enquire Room'}
            </button>

            {/* Sign In / Dashboard */}
            {isAuthenticated ? (
              <Link
                href={getDashboardLink()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-navy-800 text-white hover:bg-navy-900 transition-all shadow-sm"
              >
                <span>{isHindi ? 'डैशबोर्ड' : 'Dashboard'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-navy-800 text-white hover:bg-navy-900 transition-all shadow-sm"
              >
                <span>{isHindi ? 'साइन इन' : 'Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 pb-4 border-t border-slate-200/80 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl px-4 flex flex-col gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-slate-700 hover:text-blue-600 py-1.5 transition-colors"
              >
                {link.name}
              </a>
            ))}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <button
                onClick={toggleLanguage}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 text-slate-700"
              >
                <Languages className="w-4 h-4 text-blue-600" />
                <span>{isHindi ? 'भाषा: 🇮🇳 हिन्दी (Change to English)' : 'Language: 🇬🇧 English (हिन्दी में बदलें)'}</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenEnquiry();
                }}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 text-center"
              >
                {isHindi ? 'कमरा इन्क्वायरी' : 'Enquire for a Room'}
              </button>

              {isAuthenticated ? (
                <Link
                  href={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold bg-navy-800 text-white"
                >
                  <span>{isHindi ? 'डैशबोर्ड पर जाएं' : 'Go to Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold bg-navy-800 text-white"
                >
                  <span>{isHindi ? 'साइन इन करें' : 'Sign In'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

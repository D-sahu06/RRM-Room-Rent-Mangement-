'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../lib/api';
import { Menu, Bell, Home, User, LogOut, ChevronDown, Languages, Check } from 'lucide-react';

interface TopNavbarProps {
  onOpenMobile: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ onOpenMobile }) => {
  const { user, logout } = useAuth();
  const { language, setLanguage, isHindi, t } = useLanguage();
  const [unreadCount, setUnreadCount] = useState(0);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  // Close language dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const fetchUnread = async () => {
      try {
        const res = await api.get('/notifications');
        if (res.data?.success && isMounted) {
          const count = res.data.unreadCount ?? (res.data.data?.filter((n: any) => !n.isRead).length || 0);
          setUnreadCount(count);
        }
      } catch (e) {
        // silent catch
      }
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const getRoleBadgeText = () => {
    if (!user?.role) return '';
    if (user.role === 'owner') return isHindi ? 'मकान मालिक' : 'OWNER';
    if (user.role === 'tenant') return isHindi ? 'किराएदार' : 'TENANT';
    if (user.role === 'superadmin') return isHindi ? 'सुपर एडमिन' : 'SUPER ADMIN';
    return String(user.role).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200/80 px-3 sm:px-6 lg:px-8 py-3 sm:py-3.5 shadow-sm">
      <div className="flex items-center justify-between gap-2 min-w-0">
        {/* Left: Mobile hamburger & Active Property indicator */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={onOpenMobile}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-navy-800 hover:bg-slate-100 transition-colors flex-shrink-0"
            aria-label="Open sidebar menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Active Property Badge */}
          <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
            <Home className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span className="text-xs font-bold text-navy-800 truncate max-w-[110px] sm:max-w-none">
              {user?.tenantData?.propertyId?.name || (user?.role === 'superadmin' ? (isHindi ? 'सुपर एडमिन' : 'Super Admin') : 'Gourav Home')}
            </span>
            <span className="text-[11px] text-slate-400 hidden md:inline truncate">
              • {user?.tenantData?.propertyId?.address?.locality || 'Kushwah Nagar, Indore'}
            </span>
          </div>
        </div>

        {/* Right: Language Selector, Notifications & User Menu */}
        <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
          {/* Language Selector Dropdown */}
          <div className="relative" ref={langDropdownRef}>
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-navy-900 transition-all text-xs font-semibold shadow-sm active:scale-95"
              title={isHindi ? 'भाषा बदलें (Change Language)' : 'Change Language (भाषा बदलें)'}
            >
              <Languages className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span className="hidden sm:inline font-bold text-xs">
                {language === 'hi' ? '🇮🇳 हिन्दी' : '🇬🇧 English'}
              </span>
              <ChevronDown
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 transition-transform duration-200 ${
                  langDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  {isHindi ? 'भाषा चुनें / Select' : 'Select Language'}
                </div>

                {/* English Option */}
                <button
                  onClick={() => {
                    setLanguage('en');
                    setLangDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between text-xs transition-colors ${
                    language === 'en'
                      ? 'bg-blue-50/80 text-blue-700 font-bold'
                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base leading-none">🇬🇧</span>
                    <div>
                      <div className="leading-tight">English</div>
                      <div className="text-[10px] text-slate-400 font-normal">English (Default)</div>
                    </div>
                  </div>
                  {language === 'en' && <Check className="w-4 h-4 text-blue-600 stroke-[2.5]" />}
                </button>

                {/* Hindi Option */}
                <button
                  onClick={() => {
                    setLanguage('hi');
                    setLangDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between text-xs transition-colors ${
                    language === 'hi'
                      ? 'bg-blue-50/80 text-blue-700 font-bold'
                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base leading-none">🇮🇳</span>
                    <div>
                      <div className="leading-tight">हिन्दी</div>
                      <div className="text-[10px] text-slate-400 font-normal">Hindi Language</div>
                    </div>
                  </div>
                  {language === 'hi' && <Check className="w-4 h-4 text-blue-600 stroke-[2.5]" />}
                </button>
              </div>
            )}
          </div>

          {/* Notifications Button with Dynamic Alert Badge */}
          <Link
            href={
              user?.role === 'superadmin'
                ? '/admin/notifications'
                : user?.role === 'owner'
                ? '/owner/notifications'
                : '/tenant/notifications'
            }
            className="relative p-2 rounded-xl text-slate-500 hover:text-navy-800 hover:bg-slate-100 transition-colors"
            title={
              isHindi
                ? unreadCount > 0
                  ? `${unreadCount} नई सूचनाएं`
                  : 'सूचनाएं'
                : unreadCount > 0
                ? `${unreadCount} unread notification(s)`
                : 'Notifications'
            }
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 ? (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white font-extrabold text-[10px] flex items-center justify-center ring-2 ring-white animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            ) : null}
          </Link>

          <div className="hidden sm:block h-5 w-px bg-slate-200 mx-1" />

          {/* User Profile Pill */}
          <div className="flex items-center gap-1.5 sm:gap-2 pl-0.5 sm:pl-1">
            <div className="w-8 h-8 rounded-xl bg-navy-800 text-white flex items-center justify-center font-bold text-xs shadow-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="hidden sm:block text-left">
              <span className="text-xs font-bold text-navy-800 block leading-tight">
                {user?.name || (isHindi ? 'अधिकृत उपयोगकर्ता' : 'Authorized User')}
              </span>
              <span className="text-[10px] text-blue-600 font-semibold uppercase tracking-wider block">
                {getRoleBadgeText()}
              </span>
            </div>
            <button
              onClick={logout}
              title={isHindi ? 'लॉग आउट (Sign Out)' : 'Sign Out'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors ml-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

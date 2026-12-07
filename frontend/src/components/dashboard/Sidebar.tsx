'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '../brand/Logo';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  LayoutDashboard,
  Building,
  KeyRound,
  Users,
  CreditCard,
  Zap,
  FileText,
  MessageSquareWarning,
  Wrench,
  Bell,
  BarChart3,
  Settings,
  Shield,
  FileClock,
  UserCheck,
  QrCode,
  Receipt,
  User,
  LogOut,
  X
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t, isHindi } = useLanguage();

  const role = user?.role || 'owner';

  // Role-specific navigation links with dynamic translation
  const superAdminLinks = [
    { name: t('dashboard'), href: '/admin', icon: LayoutDashboard },
    { name: t('owners'), href: '/admin/owners', icon: UserCheck },
    { name: t('properties'), href: '/admin/properties', icon: Building },
    { name: t('rooms'), href: '/admin/rooms', icon: KeyRound },
    { name: t('tenants'), href: '/admin/tenants', icon: Users },
    { name: t('rentManagement'), href: '/admin/rent', icon: CreditCard },
    { name: t('paymentsUpi'), href: '/admin/payments', icon: QrCode },
    { name: t('electricityBills'), href: '/admin/electricity', icon: Zap },
    { name: t('documents'), href: '/admin/documents', icon: FileText },
    { name: t('complaints'), href: '/admin/complaints', icon: MessageSquareWarning },
    { name: t('maintenance'), href: '/admin/maintenance', icon: Wrench },
    { name: t('notifications'), href: '/admin/notifications', icon: Bell },
    { name: t('reports'), href: '/admin/reports', icon: BarChart3 },
    { name: t('auditLogs'), href: '/admin/audit', icon: FileClock },
    { name: t('settings'), href: '/admin/settings', icon: Settings },
  ];

  const ownerLinks = [
    { name: t('dashboard'), href: '/owner', icon: LayoutDashboard },
    { name: t('myProperties'), href: '/owner/properties', icon: Building },
    { name: t('rooms'), href: '/owner/rooms', icon: KeyRound },
    { name: t('tenants'), href: '/owner/tenants', icon: Users },
    { name: t('rentManagement'), href: '/owner/rent', icon: CreditCard },
    { name: t('paymentsUpi'), href: '/owner/payments', icon: QrCode },
    { name: t('electricityBills'), href: '/owner/electricity', icon: Zap },
    { name: t('documents'), href: '/owner/documents', icon: FileText },
    { name: t('complaints'), href: '/owner/complaints', icon: MessageSquareWarning },
    { name: t('maintenance'), href: '/owner/maintenance', icon: Wrench },
    { name: t('notifications'), href: '/owner/notifications', icon: Bell },
    { name: t('reports'), href: '/owner/reports', icon: BarChart3 },
    { name: t('profileSettings'), href: '/owner/settings', icon: Settings },
  ];

  const tenantLinks = [
    { name: t('dashboard'), href: '/tenant', icon: LayoutDashboard },
    { name: t('myProperty'), href: '/tenant/property', icon: Building },
    { name: t('myRoom'), href: '/tenant/room', icon: KeyRound },
    { name: t('myRentBills'), href: '/tenant/rent', icon: CreditCard },
    { name: t('electricityBills'), href: '/tenant/electricity', icon: Zap },
    { name: t('payOnlineUpi'), href: '/tenant/pay', icon: QrCode },
    { name: t('paymentReceipts'), href: '/tenant/receipts', icon: Receipt },
    { name: t('myDocuments'), href: '/tenant/documents', icon: FileText },
    { name: t('raiseComplaint'), href: '/tenant/complaints', icon: MessageSquareWarning },
    { name: t('maintenance'), href: '/tenant/maintenance', icon: Wrench },
    { name: t('notifications'), href: '/tenant/notifications', icon: Bell },
    { name: t('myProfile'), href: '/tenant/profile', icon: User },
  ];

  const navigation =
    role === 'superadmin'
      ? superAdminLinks
      : role === 'owner'
      ? ownerLinks
      : tenantLinks;

  const getRoleLabel = () => {
    if (role === 'superadmin') return t('superAdminPortal');
    if (role === 'owner') return t('ownerManagement');
    return t('tenantPortal');
  };

  const getUserRoleDisplay = () => {
    if (role === 'owner') return t('owner');
    if (role === 'tenant') return t('tenant');
    if (role === 'superadmin') return t('superadmin');
    return role;
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-800 text-slate-300">
      {/* Brand & Portal Header */}
      <div className="p-5 border-b border-navy-700/80 flex items-center justify-between">
        <Logo variant="dark" size="sm" href={role === 'superadmin' ? '/admin' : role === 'owner' ? '/owner' : '/tenant'} />
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-700"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role Pill */}
      <div className="px-5 py-3 border-b border-navy-700/40 bg-navy-900/40">
        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/20">
          {getRoleLabel()}
        </span>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== '/admin' &&
              item.href !== '/owner' &&
              item.href !== '/tenant' &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                  : 'text-slate-300 hover:bg-navy-700/70 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span className="truncate">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer Profile & Sign Out */}
      <div className="p-4 border-t border-navy-700/80 bg-navy-900/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {user?.name || (isHindi ? 'अधिकृत उपयोगकर्ता' : 'Authorized User')}
              </p>
              <p className="text-[10px] text-slate-400 truncate">{getUserRoleDisplay()}</p>
            </div>
          </div>
          <button
            onClick={logout}
            title={t('signOut')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-navy-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 z-30 shadow-xl">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

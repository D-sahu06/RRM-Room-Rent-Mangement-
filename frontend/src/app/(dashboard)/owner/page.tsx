'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '../../../context/LanguageContext';
import api from '../../../lib/api';
import { StatCard } from '../../../components/ui/StatCard';
import { Badge } from '../../../components/ui/Badge';
import { formatCurrency } from '../../../lib/utils';
import {
  Building,
  KeyRound,
  DoorOpen,
  DoorClosed,
  IndianRupee,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  UserPlus,
  Zap,
  CreditCard,
  QrCode,
  ArrowRight,
  TrendingUp,
  MessageSquareWarning,
  Wrench
} from 'lucide-react';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const { isHindi } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [rooms, setRooms] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [overviewRes, roomsRes] = await Promise.all([
          api.get('/properties/overview').catch(() => ({ data: { success: false, data: null } })),
          api.get('/properties/rooms/all').catch(() => ({ data: { success: false, data: [] } }))
        ]);

        if (overviewRes.data?.success) {
          setOverview(overviewRes.data.data);
        }
        if (roomsRes.data?.success) {
          setRooms(roomsRes.data.data);
        }
      } catch (err) {
        console.error('Failed to load owner dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome & Quick Greeting Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
              {isHindi ? 'मकान मालिक अवलोकन (Owner Overview)' : 'Owner Overview'}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {isHindi ? 'सक्रिय संपत्ति: Gourav Home' : 'Property: Gourav Home'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? `वापसी पर स्वागत है, ${user?.name || 'मकान मालिक'}! 👋` : `Welcome back, ${user?.name || 'Landlord'}! 👋`}
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-xl">
            {isHindi
              ? 'यहाँ आपकी संपत्ति, कमरों की स्थिति और किराया वसूली का लाइव सारांश है।'
              : 'Here is your live rental summary for your properties and active rooms.'}
          </p>
        </div>

        {/* Quick Actions Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/owner/tenants?action=new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isHindi ? 'किराएदार जोड़ें' : 'Create Tenant'}</span>
          </Link>
          <Link
            href="/owner/rooms"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-navy-800 hover:bg-slate-200 transition-all"
          >
            <KeyRound className="w-4 h-4" />
            <span>{isHindi ? 'कमरे प्रबंधित करें' : 'Add / Manage Rooms'}</span>
          </Link>
          <Link
            href="/owner/payments"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-navy-800 hover:bg-slate-200 transition-all"
          >
            <QrCode className="w-4 h-4" />
            <span>{isHindi ? 'UPI भुगतान' : 'UPI Payments'}</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title={isHindi ? 'कुल कमरे' : 'Total Rooms'}
          value={overview?.totalRooms ?? rooms.length}
          subtitle={isHindi ? 'प्रॉपर्टी के सभी कमरे' : 'Property Rooms'}
          icon={KeyRound}
          color="navy"
        />
        <StatCard
          title={isHindi ? 'भरे हुए कमरे' : 'Occupied Rooms'}
          value={overview?.occupiedRooms ?? rooms.filter((r) => r.status === 'occupied').length}
          subtitle={
            isHindi
              ? `${rooms.length ? Math.round((rooms.filter((r) => r.status === 'occupied').length / rooms.length) * 100) : 0}% अधिभोग`
              : `${rooms.length ? Math.round((rooms.filter((r) => r.status === 'occupied').length / rooms.length) * 100) : 0}% Occupancy`
          }
          icon={DoorClosed}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'खाली कमरे' : 'Vacant Rooms'}
          value={overview?.vacantRooms ?? rooms.filter((r) => r.status === 'vacant').length}
          subtitle={isHindi ? 'आवंटन के लिए तैयार' : 'Ready for allotment'}
          icon={DoorOpen}
          color="emerald"
        />
        <StatCard
          title={isHindi ? 'अपेक्षित किराया' : 'Expected Rent'}
          value={formatCurrency(overview?.expectedMonthlyRent ?? 1700)}
          subtitle={isHindi ? 'मासिक सक्रिय अनुबंध' : 'Monthly active contracts'}
          icon={IndianRupee}
          color="indigo"
        />
      </div>

      {/* Secondary Metrics: Rent Collections & Dues */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {isHindi ? 'वसूल किया गया किराया (इस माह)' : 'Rent Collected (This Month)'}
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600">
            {formatCurrency(overview?.rentCollected ?? 1700)}
          </div>
          <span className="text-xs text-slate-400 block mt-1 font-medium">
            {isHindi ? 'सत्यापित भुगतानों से' : 'From verified payments'}
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {isHindi ? 'बकाया राशि' : 'Pending Dues'}
            </span>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">
            {formatCurrency(overview?.pendingDues ?? 0)}
          </div>
          <span className="text-xs text-slate-400 block mt-1 font-medium">
            {isHindi ? 'किराया और बिजली बकाया' : 'Rent & electricity dues'}
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {isHindi ? 'सक्रिय शिकायतें' : 'Active Complaints'}
            </span>
            <MessageSquareWarning className="w-5 h-5 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-rose-600">
            {overview?.openComplaintsCount ?? 0}
          </div>
          <span className="text-xs text-slate-400 block mt-1 font-medium">
            {isHindi ? 'किराएदार द्वारा दर्ज मुद्दे' : 'Tenant issues reported'}
          </span>
        </div>
      </div>

      {/* Room Status Overview */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-navy-800">
              {isHindi ? 'कमरों की स्थिति और अधिभोग अवलोकन' : 'Room Status & Occupancy Overview'}
            </h3>
            <p className="text-xs text-slate-500">
              {isHindi ? 'वर्तमान में कमरों का आवंटन' : 'Current allocation across property'}
            </p>
          </div>
          <Link
            href="/owner/rooms"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>{isHindi ? 'सभी कमरे प्रबंधित करें' : 'Manage All Rooms'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {rooms.length === 0 && !loading ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <KeyRound className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">
              {isHindi ? 'कोई कमरा नहीं मिला।' : 'No rooms found.'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi ? 'अधिभोग ट्रैक करने के लिए अपना पहला कमरा जोड़ें।' : 'Add your first rental room to start tracking occupancy.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {rooms.map((room) => {
              const isOccupied = room.status === 'occupied';
              const isVacant = room.status === 'vacant';

              return (
                <div
                  key={room._id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isOccupied
                      ? 'bg-slate-50/70 border-slate-200'
                      : isVacant
                      ? 'bg-emerald-50/30 border-emerald-200'
                      : 'bg-amber-50/30 border-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-base font-bold text-navy-800">
                      {isHindi ? 'कमरा' : 'Room'} {room.roomNumber}
                    </span>
                    <Badge
                      variant={isOccupied ? 'info' : isVacant ? 'success' : 'warning'}
                      size="sm"
                      dot
                    >
                      {isOccupied
                        ? isHindi
                          ? 'भरा हुआ (Occupied)'
                          : 'Occupied'
                        : isVacant
                        ? isHindi
                          ? 'खाली (Vacant)'
                          : 'Vacant'
                        : room.status}
                    </Badge>
                  </div>

                  <div className="space-y-1 mb-3 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span>{isHindi ? 'प्रकार:' : 'Type:'}</span>
                      <span className="font-semibold capitalize text-slate-800">
                        {room.roomType} ({isHindi ? 'मंजिल' : 'Floor'} {room.floor})
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>{isHindi ? 'किराया:' : 'Rent:'}</span>
                      <span className="font-bold text-navy-800">{formatCurrency(room.monthlyRent)}/mo</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>{isHindi ? 'सबमीटर:' : 'Submeter:'}</span>
                      <span className="font-medium text-blue-600">{room.meterNumber || 'MTR-AUTO'} (₹{room.electricityRatePerUnit}/u)</span>
                    </div>
                  </div>

                  {isOccupied && room.currentTenantId ? (
                    <div className="pt-2 border-t border-slate-200/80 text-xs">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">
                        {isHindi ? 'किराएदार' : 'Tenant'}
                      </span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {typeof room.currentTenantId === 'object' ? room.currentTenantId.fullName : 'Active Tenant'}
                      </span>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-emerald-100 flex items-center justify-between">
                      <span className="text-xs text-emerald-700 font-medium">
                        {isHindi ? 'उपलब्ध' : 'Available'}
                      </span>
                      <Link
                        href={`/owner/tenants?action=new&room=${room._id}`}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        {isHindi ? 'कमरा आवंटित करें →' : 'Allot Room →'}
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

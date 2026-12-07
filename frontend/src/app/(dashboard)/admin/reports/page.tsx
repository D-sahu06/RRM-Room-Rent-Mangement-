'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/utils';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  BarChart3,
  TrendingUp,
  Building,
  KeyRound,
  Users,
  ShieldAlert,
  CreditCard
} from 'lucide-react';

export default function AdminReportsPage() {
  const { isHindi } = useLanguage();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/stats');
        if (res.data?.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const occupancyRate =
    stats?.totalRooms > 0
      ? Math.round((stats.occupiedRooms / stats.totalRooms) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
          {isHindi ? 'प्लेटफ़ॉर्म एनालिटिक्स और विकास' : 'Platform Analytics & Growth'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isHindi
            ? 'उच्च स्तरीय परिचालन मेट्रिक्स, मकान मालिक गतिविधि, प्लेटफ़ॉर्म राजस्व और कमरा उपयोगिता।'
            : 'High-level operational metrics, landlord activity, platform revenue, and space utilization.'}
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={isHindi ? 'प्लेटफ़ॉर्म सकल आय' : 'Platform Gross Volume'}
          value={formatCurrency(stats?.totalRevenue || 0)}
          icon={TrendingUp}
          color="emerald"
          subtitle={isHindi ? 'सभी सत्यापित भुगतान' : 'All verified payments'}
        />
        <StatCard
          title={isHindi ? 'कुल मकान मालिक' : 'Total Landlords'}
          value={stats?.totalOwners || 0}
          icon={Users}
          color="blue"
          subtitle={isHindi ? 'पंजीकृत मालिक' : 'Registered owners'}
        />
        <StatCard
          title={isHindi ? 'समग्र अधिभोग' : 'Overall Occupancy'}
          value={`${occupancyRate}%`}
          icon={Building}
          color="indigo"
          subtitle={
            isHindi
              ? `${stats?.totalRooms || 0} में से ${stats?.occupiedRooms || 0} कमरे`
              : `${stats?.occupiedRooms || 0} of ${stats?.totalRooms || 0} rooms`
          }
        />
        <StatCard
          title={isHindi ? 'सक्रिय किरायेदार' : 'Active Tenants'}
          value={stats?.totalTenants || 0}
          icon={KeyRound}
          color="amber"
          subtitle={isHindi ? 'वर्तमान में निवासरत' : 'Currently residing'}
        />
      </div>

      {/* System Distribution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="font-bold text-navy-800 text-sm flex items-center gap-2">
            <Building className="w-4 h-4 text-blue-600" />
            <span>{isHindi ? 'प्लेटफ़ॉर्म इन्वेंटरी विवरण' : 'Platform Inventory Breakdown'}</span>
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'कुल पंजीकृत संपत्तियां' : 'Total Registered Properties'}
              </span>
              <span className="font-bold text-navy-800">{stats?.totalProperties || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'कुल कमरे' : 'Total Room Units'}
              </span>
              <span className="font-bold text-navy-800">{stats?.totalRooms || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-100">
              <span className="font-semibold text-emerald-800">
                {isHindi ? 'भरे हुए कमरे' : 'Occupied Units'}
              </span>
              <span className="font-bold text-emerald-800">{stats?.occupiedRooms || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-100">
              <span className="font-semibold text-amber-800">
                {isHindi ? 'उपलब्ध खाली कमरे' : 'Vacant Units Available'}
              </span>
              <span className="font-bold text-amber-800">{stats?.vacantRooms || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="font-bold text-navy-800 text-sm flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            <span>{isHindi ? 'वित्तीय एवं निपटान स्थिति' : 'Financial & Settlement Health'}</span>
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'निपटान मुद्रा' : 'Settlement Currency'}
              </span>
              <span className="font-bold text-navy-800">INR (₹)</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'प्राथमिक भुगतान चैनल' : 'Primary Payment Rails'}
              </span>
              <span className="font-bold text-navy-800">UPI (Direct P2P Settlement)</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-100">
              <span className="font-bold text-emerald-800">
                {isHindi ? 'कुल निपटाया गया वॉल्यूम' : 'Total Settled Volume'}
              </span>
              <span className="font-bold text-emerald-800">{formatCurrency(stats?.totalRevenue || 0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

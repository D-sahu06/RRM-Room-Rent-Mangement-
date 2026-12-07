'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/utils';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  BarChart3,
  TrendingUp,
  CreditCard,
  Building,
  KeyRound,
  Zap,
  Users,
  Download
} from 'lucide-react';

export default function OwnerReportsPage() {
  const { isHindi } = useLanguage();
  const [overview, setOverview] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const [overviewRes, payRes] = await Promise.all([
          api.get('/properties/overview'),
          api.get('/payments')
        ]);

        if (overviewRes.data?.success) setOverview(overviewRes.data.data);
        if (payRes.data?.success) setPayments(payRes.data.data);
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, []);

  const totalRevenue = payments
    .filter((p) => p.status === 'verified')
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const rentPaymentsTotal = payments
    .filter((p) => p.status === 'verified' && (p.billType === 'rent' || p.billType === 'combined'))
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const powerPaymentsTotal = payments
    .filter((p) => p.status === 'verified' && p.billType === 'electricity')
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const occupancyRate =
    overview?.totalRooms > 0
      ? Math.round((overview.occupiedRooms / overview.totalRooms) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'वित्तीय एवं अधिभोग रिपोर्ट्स' : 'Financial & Occupancy Reports'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'अपनी संपत्तियों की आय, किराया वसूली, कमरों का अधिभोग और कैशफ़्लो का विश्लेषण करें।'
              : "Analyze your rental portfolio's earnings, collections, room occupancy, and cashflows."}
          </p>
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={isHindi ? 'कुल संचित आय' : 'All-Time Revenue'}
          value={formatCurrency(totalRevenue)}
          icon={TrendingUp}
          color="emerald"
          subtitle={isHindi ? 'सत्यापित आवक कैशफ़्लो' : 'Verified incoming cashflow'}
        />
        <StatCard
          title={isHindi ? 'अधिभोग दर' : 'Occupancy Rate'}
          value={`${occupancyRate}%`}
          icon={Building}
          color="blue"
          subtitle={
            isHindi
              ? `${overview?.totalRooms || 0} में से ${overview?.occupiedRooms || 0} कमरे`
              : `${overview?.occupiedRooms || 0} of ${overview?.totalRooms || 0} rooms`
          }
        />
        <StatCard
          title={isHindi ? 'मासिक अपेक्षित किराया' : 'Monthly Expected Rent'}
          value={formatCurrency(overview?.expectedMonthlyRent || 0)}
          icon={CreditCard}
          color="indigo"
          subtitle={isHindi ? 'सक्रिय अनुबंधों से' : 'Current active leases'}
        />
        <StatCard
          title={isHindi ? 'बकाया राशि' : 'Outstanding Dues'}
          value={formatCurrency(overview?.pendingDues || 0)}
          icon={CreditCard}
          color="amber"
          subtitle={isHindi ? 'लंबित किराया' : 'Uncollected rent'}
        />
      </div>

      {/* Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="font-bold text-navy-800 text-sm flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-blue-600" />
            <span>{isHindi ? 'श्रेणी अनुसार आय का विवरण' : 'Revenue Breakdown by Category'}</span>
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'कमरा किराया आय' : 'Room Rental Revenue'}
              </span>
              <span className="font-bold text-navy-800">{formatCurrency(rentPaymentsTotal)}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'बिजली सबमीटर आय' : 'Electricity Submeter Revenue'}
              </span>
              <span className="font-bold text-navy-800">{formatCurrency(powerPaymentsTotal)}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-100">
              <span className="font-bold text-emerald-800">
                {isHindi ? 'कुल सत्यापित वसूली' : 'Total Verified Collections'}
              </span>
              <span className="font-semibold text-emerald-800">{formatCurrency(totalRevenue)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="font-bold text-navy-800 text-sm flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-blue-600" />
            <span>{isHindi ? 'कमरों का वितरण' : 'Portfolio Space Distribution'}</span>
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'भरे हुए कमरे' : 'Occupied Rooms'}
              </span>
              <span className="font-bold text-emerald-600">
                {overview?.occupiedRooms || 0} {isHindi ? 'कमरे' : 'Rooms'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'खाली कमरे (आवंटन के लिए तैयार)' : 'Vacant Rooms (Ready to Allot)'}
              </span>
              <span className="font-bold text-amber-600">
                {overview?.vacantRooms || 0} {isHindi ? 'कमरे' : 'Rooms'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'रखरखाव में' : 'Under Maintenance'}
              </span>
              <span className="font-bold text-rose-600">
                {overview?.maintenanceRooms || 0} {isHindi ? 'कमरे' : 'Rooms'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
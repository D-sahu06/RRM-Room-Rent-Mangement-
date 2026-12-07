'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Zap,
  Gauge,
  Search,
  Calendar,
  CheckCircle2
} from 'lucide-react';

export default function AdminElectricityPage() {
  const { isHindi } = useLanguage();
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const today = new Date();
  const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);

  useEffect(() => {
    const fetchElec = async () => {
      try {
        setLoading(true);
        const res = await api.get('/electricity', { params: { billingMonth: selectedMonth } });
        if (res.data?.success) {
          setBills(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load global electricity:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchElec();
  }, [selectedMonth]);

  const filtered = bills.filter((b) => {
    const q = search.toLowerCase();
    return (
      b.roomId?.roomNumber?.toLowerCase().includes(q) ||
      b.tenantId?.fullName?.toLowerCase().includes(q) ||
      b.propertyId?.name?.toLowerCase().includes(q)
    );
  });

  const totalUnits = bills.reduce((acc, b) => acc + (b.unitsConsumed || 0), 0);
  const totalAmount = bills.reduce((acc, b) => acc + (b.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'वैश्विक बिजली और सबमीटर लॉग' : 'Global Electricity & Submeter Logs'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'सिस्टम-व्यापी बिजली खपत रिकॉर्ड, टैरिफ प्रवर्तन और मीटर रीडिंग ऑडिट।'
              : 'System-wide power consumption records, tariff enforcement, and meter reading audits.'}
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल प्लेटफ़ॉर्म यूनिट्स' : 'Total Platform Units'}
          value={`${totalUnits} kWh`}
          icon={Gauge}
          color="blue"
          subtitle={isHindi ? `${selectedMonth} के लिए` : `For ${selectedMonth}`}
        />
        <StatCard
          title={isHindi ? 'कुल बिल की गई बिजली' : 'Total Electricity Billed'}
          value={formatCurrency(totalAmount)}
          icon={Zap}
          color="amber"
          subtitle={isHindi ? 'सभी संपत्तियों में' : 'Across all properties'}
        />
        <StatCard
          title={isHindi ? 'दर्ज सबमीटर' : 'Logged Submeters'}
          value={bills.length}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'रीड किए गए मीटर' : 'Meters read'}
        />
      </div>

      {/* Filter and Month Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span>{isHindi ? 'बिलिंग माह:' : 'Billing Month:'}</span>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-transparent text-xs font-bold text-navy-800 focus:outline-none"
          />
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              isHindi
                ? 'कमरा, किरायेदार, संपत्ति द्वारा खोजें...'
                : 'Search room, tenant, property...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'सबमीटर लॉग लोड हो रहे हैं...' : 'Loading submeter logs...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Zap className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi
                ? `${selectedMonth} के लिए कोई बिजली रीडिंग दर्ज नहीं की गई है`
                : `No electricity readings recorded for ${selectedMonth}`}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'संपत्ति और कमरा' : 'Property & Room'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'निवासी' : 'Resident'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'पिछली यूनिट' : 'Prev Unit'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'वर्तमान यूनिट' : 'Curr Unit'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'उपयोग की गई यूनिट' : 'Units Used'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'दर / यूनिट' : 'Rate / Unit'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कुल राशि' : 'Total Amount'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-navy-800">
                        {isHindi ? `कमरा ${b.roomId?.roomNumber || '—'}` : `Room ${b.roomId?.roomNumber || '—'}`}
                      </p>
                      <p className="text-[10px] text-slate-400">{b.propertyId?.name || '—'}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {b.tenantId?.fullName || (isHindi ? 'अनावंटित' : 'Unallotted')}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono">
                      {b.previousReading}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                      {b.currentReading}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-blue-600">
                      {b.unitsConsumed} kWh
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      ₹{b.ratePerUnit}/{isHindi ? 'यूनिट' : 'unit'}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      {formatCurrency(b.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge variant={b.status === 'paid' ? 'success' : 'warning'} size="sm">
                        {b.status === 'paid'
                          ? (isHindi ? 'भुगतान किया गया' : 'paid')
                          : (isHindi ? 'बाकी' : b.status)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate, formatCurrency } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Wrench,
  Search,
  CheckCircle2,
  Clock,
  IndianRupee
} from 'lucide-react';

export default function AdminMaintenancePage() {
  const { isHindi } = useLanguage();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        const res = await api.get('/maintenance');
        if (res.data?.success) {
          setTickets(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load global maintenance:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  const filtered = tickets.filter((t) => {
    const q = search.toLowerCase();
    return (
      t.description?.toLowerCase().includes(q) ||
      t.category?.toLowerCase().includes(q) ||
      t.tenantId?.fullName?.toLowerCase().includes(q) ||
      t.propertyId?.name?.toLowerCase().includes(q)
    );
  });

  const totalCost = tickets.reduce((acc, t) => acc + (t.repairCost || 0), 0);
  const activeCount = tickets.filter((t) => t.status !== 'completed' && t.status !== 'rejected').length;

  const getStatusLabel = (st: string) => {
    if (st === 'completed') return isHindi ? 'पूरा हुआ' : 'completed';
    if (st === 'rejected') return isHindi ? 'अस्वीकृत' : 'rejected';
    if (st === 'in_progress') return isHindi ? 'प्रगति पर' : 'in progress';
    return isHindi ? 'लंबित' : 'pending';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'वैश्विक रखरखाव टिकट' : 'Global Maintenance Tickets'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'सिस्टम-व्यापी रखरखाव लॉग, मरम्मत व्यय और संपत्ति रखरखाव प्रदर्शन।'
              : 'System-wide maintenance log, repair expenditures, and property maintenance performance.'}
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल प्लेटफ़ॉर्म अनुरोध' : 'Total Platform Requests'}
          value={tickets.length}
          icon={Wrench}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'सक्रिय मरम्मत कार्य' : 'Active Repair Jobs'}
          value={activeCount}
          icon={Clock}
          color="amber"
          subtitle={isHindi ? 'पूरा होना बाकी' : 'Pending completion'}
        />
        <StatCard
          title={isHindi ? 'प्लेटफ़ॉर्म मरम्मत खर्च' : 'Platform Repair Spend'}
          value={formatCurrency(totalCost)}
          icon={IndianRupee}
          color="emerald"
          subtitle={isHindi ? 'कुल दर्ज मरम्मत लागत' : 'Total logged repair costs'}
        />
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              isHindi
                ? 'समस्या, संपत्ति, निवासी द्वारा खोजें...'
                : 'Search tickets by issue, property, resident...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Tickets Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'रखरखाव लॉग लोड हो रहा है...' : 'Loading maintenance log...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Wrench className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई रखरखाव टिकट नहीं मिला' : 'No maintenance tickets found'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'तारीख' : 'Date'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'निवासी / कमरा' : 'Resident / Room'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'संपत्ति' : 'Property'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'श्रेणी' : 'Category'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'विवरण' : 'Description'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'मरम्मत लागत' : 'Repair Cost'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(t.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-navy-800">{t.tenantId?.fullName}</div>
                      <div className="text-[10px] text-blue-600">
                        {isHindi
                          ? `कमरा ${t.roomId?.roomNumber || '—'}`
                          : `Room ${t.roomId?.roomNumber || '—'}`}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {t.propertyId?.name || '—'}
                    </td>
                    <td className="py-3.5 px-4 capitalize font-semibold text-slate-600">
                      {t.category.replace('_', ' ')}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm truncate text-slate-600" title={t.description}>
                      {t.description}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      {t.repairCost ? formatCurrency(t.repairCost) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge
                        variant={
                          t.status === 'completed'
                            ? 'success'
                            : t.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {getStatusLabel(t.status)}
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

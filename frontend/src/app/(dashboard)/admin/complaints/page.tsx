'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  MessageSquareWarning,
  Search,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function AdminComplaintsPage() {
  const { isHindi } = useLanguage();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        setLoading(true);
        const res = await api.get('/complaints');
        if (res.data?.success) {
          setComplaints(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load global complaints:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  const filtered = complaints.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.description?.toLowerCase().includes(q) ||
      c.category?.toLowerCase().includes(q) ||
      c.tenantId?.fullName?.toLowerCase().includes(q) ||
      c.propertyId?.name?.toLowerCase().includes(q)
    );
  });

  const activeCount = complaints.filter((c) => c.status !== 'resolved' && c.status !== 'rejected').length;
  const resolvedCount = complaints.filter((c) => c.status === 'resolved').length;

  const getPriorityLabel = (pri: string) => {
    if (pri === 'urgent') return isHindi ? 'अत्यावश्यक' : 'urgent';
    if (pri === 'high') return isHindi ? 'उच्च' : 'high';
    if (pri === 'medium') return isHindi ? 'मध्यम' : 'medium';
    return isHindi ? 'कम' : 'low';
  };

  const getStatusLabel = (st: string) => {
    if (st === 'resolved') return isHindi ? 'हल किया गया' : 'resolved';
    if (st === 'rejected') return isHindi ? 'अस्वीकृत' : 'rejected';
    if (st === 'in_progress') return isHindi ? 'प्रगति पर' : 'in progress';
    return isHindi ? 'लंबित' : 'pending';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'सिस्टम शिकायत लॉग' : 'System Grievance Logs'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'किरायेदार विवादों, पड़ोस की शिकायतों और मकान मालिक के समाधान प्रदर्शन का ऑडिट।'
              : 'Audit tenant disputes, neighborhood complaints, and landlord resolution performance.'}
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल प्लेटफ़ॉर्म शिकायतें' : 'Total Platform Grievances'}
          value={complaints.length}
          icon={MessageSquareWarning}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'सक्रिय अनसुलझी' : 'Active Unresolved'}
          value={activeCount}
          icon={AlertCircle}
          color="amber"
          subtitle={isHindi ? 'कार्रवाई लंबित' : 'Pending action'}
        />
        <StatCard
          title={isHindi ? 'सुलझाए गए मामले' : 'Resolved Issues'}
          value={resolvedCount}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'सफलतापूर्वक बंद' : 'Successfully closed'}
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
                ? 'किरायेदार, संपत्ति, विवरण द्वारा खोजें...'
                : 'Search grievances by tenant, property, description...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Complaints Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'शिकायत लॉग लोड हो रहे हैं...' : 'Loading grievance logs...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <MessageSquareWarning className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई शिकायत नहीं मिली' : 'No grievances found'}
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
                  <th className="py-3.5 px-4">{isHindi ? 'प्राथमिकता' : 'Priority'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-navy-800">{c.tenantId?.fullName}</div>
                      <div className="text-[10px] text-blue-600">
                        {isHindi
                          ? `कमरा ${c.roomId?.roomNumber || '—'}`
                          : `Room ${c.roomId?.roomNumber || '—'}`}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {c.propertyId?.name || '—'}
                    </td>
                    <td className="py-3.5 px-4 capitalize font-semibold text-slate-600">
                      {c.category.replace('_', ' ')}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm truncate text-slate-600" title={c.description}>
                      {c.description}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        c.priority === 'urgent'
                          ? 'bg-rose-100 text-rose-700'
                          : c.priority === 'high'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {getPriorityLabel(c.priority)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge
                        variant={
                          c.status === 'resolved'
                            ? 'success'
                            : c.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {getStatusLabel(c.status)}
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

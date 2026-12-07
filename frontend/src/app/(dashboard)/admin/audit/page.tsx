'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  FileClock,
  Search,
  ShieldCheck,
  ShieldAlert,
  User,
  Activity
} from 'lucide-react';

export default function AdminAuditPage() {
  const { isHindi } = useLanguage();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchAudit = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/audit');
        if (res.data?.success) {
          setLogs(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load audit logs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAudit();
  }, []);

  const filtered = logs.filter((l) => {
    const q = search.toLowerCase();
    return (
      l.action?.toLowerCase().includes(q) ||
      l.role?.toLowerCase().includes(q) ||
      l.ipAddress?.toLowerCase().includes(q) ||
      JSON.stringify(l.details || {}).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'सुरक्षा और ऑडिट लॉग' : 'Security & Audit Logs'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'अपरिवर्तनीय सिस्टम ऑडिट ट्रेल जो प्रशासनिक कार्रवाइयों, लॉगिन, स्थिति परिवर्तनों और भूमिका असाइनमेंट को रिकॉर्ड करता है।'
              : 'Immutable system audit trail recording administrative actions, logins, status changes, and role assignments.'}
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल ऑडिट प्रविष्टियां' : 'Total Audit Entries'}
          value={logs.length}
          icon={FileClock}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'सुरक्षा कार्रवाइयां' : 'Security Actions'}
          value={logs.filter((l) => l.action?.includes('STATUS') || l.action?.includes('PASSWORD') || l.action?.includes('CREATE')).length}
          icon={ShieldCheck}
          color="emerald"
          subtitle={isHindi ? 'महत्वपूर्ण संचालन' : 'Critical operations'}
        />
        <StatCard
          title={isHindi ? 'एडमिन लॉग इवेंट्स' : 'Admin Log Events'}
          value={logs.filter((l) => l.role === 'superadmin').length}
          icon={Activity}
          color="indigo"
          subtitle={isHindi ? 'सुपर एडमिन द्वारा निष्पादित' : 'Super Admin executed'}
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
                ? 'कार्रवाई, भूमिका, आईपी पता, विवरण द्वारा खोजें...'
                : 'Search by action, role, IP address, details...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'ऑडिट ट्रेल लोड हो रहा है...' : 'Loading audit trail...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <FileClock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई ऑडिट लॉग प्रविष्टि नहीं मिली' : 'No audit log entries found'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'समय' : 'Timestamp'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कार्रवाई' : 'Action'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'भूमिका / उपयोगकर्ता' : 'Role / User ID'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'लक्षित इकाई' : 'Target Entity'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'विवरण' : 'Details'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'आईपी पता' : 'IP Address'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/80 transition-colors font-mono">
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-[11px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 capitalize font-sans">
                      <span className="font-semibold">{log.role}</span>
                      <p className="text-[10px] text-slate-400 font-mono">{log.userId?.slice(-6) || '—'}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-sans">
                      {log.entity || '—'}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate text-slate-600 font-sans" title={JSON.stringify(log.details)}>
                      {JSON.stringify(log.details) || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-500">
                      {log.ipAddress || '127.0.0.1'}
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

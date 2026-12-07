'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate, formatCurrency } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Users,
  Search,
  Phone,
  Building,
  KeyRound,
  CheckCircle2
} from 'lucide-react';

export default function AdminTenantsPage() {
  const { isHindi } = useLanguage();
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchTenants = async () => {
      try {
        setLoading(true);
        const res = await api.get('/tenants');
        if (res.data?.success) {
          setTenants(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load global tenants:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTenants();
  }, []);

  const filtered = tenants.filter((t) => {
    const q = search.toLowerCase();
    return (
      t.fullName?.toLowerCase().includes(q) ||
      t.mobileNumber?.toLowerCase().includes(q) ||
      t.propertyId?.name?.toLowerCase().includes(q) ||
      t.roomId?.roomNumber?.toLowerCase().includes(q)
    );
  });

  const active = tenants.filter((t) => (t.occupancyStatus || t.status) === 'active').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'वैश्विक किरायेदार निर्देशिका' : 'Global Tenants Directory'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'सभी संपत्तियों में पंजीकृत सभी निवासियों का सिस्टम-व्यापी रिकॉर्ड।'
              : 'System-wide record of all registered residents across properties.'}
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          title={isHindi ? 'कुल प्लेटफ़ॉर्म किरायेदार' : 'Total Platform Tenants'}
          value={tenants.length}
          icon={Users}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'सक्रिय निवासी' : 'Active Residing Occupants'}
          value={active}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'वर्तमान में सक्रिय लीज' : 'Currently active leases'}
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
                ? 'नाम, मोबाइल, संपत्ति, कमरा द्वारा खोजें...'
                : 'Search tenant by name, mobile, property, room...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Tenants Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'किरायेदार लोड हो रहे हैं...' : 'Loading tenants...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'अभी तक कोई किरायेदार पंजीकृत नहीं है' : 'No tenants registered yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'निवासी का नाम' : 'Resident Name'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'फ़ोन संपर्क' : 'Phone Contact'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'संपत्ति और कमरा' : 'Property & Room'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'तय किराया' : 'Agreed Rent'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'शामिल होने की तिथि' : 'Joining Date'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((tenant) => (
                  <tr key={tenant._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-navy-800">{tenant.fullName}</div>
                      <div className="text-[10px] text-slate-400">
                        {tenant.userId?.email || (isHindi ? 'कोई ईमेल नहीं' : 'No email')}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">
                      {tenant.mobileNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                        {isHindi
                          ? `कमरा ${tenant.roomId?.roomNumber || '—'}`
                          : `Room ${tenant.roomId?.roomNumber || '—'}`}
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">{tenant.propertyId?.name || '—'}</p>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      {formatCurrency(tenant.monthlyRent)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(tenant.joiningDate)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge
                        variant={(tenant.occupancyStatus || tenant.status || 'active') === 'active' ? 'success' : 'neutral'}
                        size="sm"
                      >
                        {(tenant.occupancyStatus || tenant.status || 'active') === 'active'
                          ? (isHindi ? 'सक्रिय' : 'ACTIVE')
                          : (isHindi ? 'निष्क्रिय' : 'INACTIVE')}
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

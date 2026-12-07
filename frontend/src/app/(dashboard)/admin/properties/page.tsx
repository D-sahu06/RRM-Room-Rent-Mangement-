'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Building,
  Search,
  MapPin,
  KeyRound,
  User,
  Plus
} from 'lucide-react';

export default function AdminPropertiesPage() {
  const { isHindi } = useLanguage();
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchProps = async () => {
      try {
        setLoading(true);
        const res = await api.get('/properties');
        if (res.data?.success) {
          setProperties(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load global properties:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProps();
  }, []);

  const filtered = properties.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.address?.city?.toLowerCase().includes(q) ||
      p.ownerDisplayName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'वैश्विक संपत्ति रजिस्ट्री' : 'Global Properties Registry'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'सभी मकान मालिकों की सभी आवासीय और वाणिज्यिक किराये की संपत्तियों का अवलोकन।'
              : 'Overview of all residential and commercial rental properties across all landlords.'}
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल संपत्तियां' : 'Total Properties'}
          value={properties.length}
          icon={Building}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'सक्रिय लिस्टिंग' : 'Active Listings'}
          value={properties.filter((p) => !p.isArchived).length}
          icon={Building}
          color="emerald"
          subtitle={isHindi ? 'प्लेटफ़ॉर्म पर सक्रिय' : 'Live on platform'}
        />
        <StatCard
          title={isHindi ? 'कवर किए गए शहर' : 'Cities Covered'}
          value={new Set(properties.map((p) => p.address?.city).filter(Boolean)).size || 1}
          icon={MapPin}
          color="indigo"
          subtitle={isHindi ? 'भौगोलिक स्थान' : 'Geographic locations'}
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
                ? 'नाम, शहर, मालिक द्वारा संपत्ति खोजें...'
                : 'Search property by name, city, owner...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Properties Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'वैश्विक संपत्ति रजिस्ट्री लोड हो रही है...' : 'Loading global property registry...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Building className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई संपत्ति नहीं मिली' : 'No properties found'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'संपत्ति का नाम' : 'Property Name'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'शहर / स्थान' : 'City / Location'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'मकान मालिक' : 'Landlord'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कुल कमरे' : 'Total Rooms'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'पंजीकरण तिथि' : 'Registration Date'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      {p.name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {p.address?.city}, {p.address?.state}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{p.ownerDisplayName || (isHindi ? 'मालिक' : 'Owner')}</div>
                      <div className="text-[10px] text-slate-400">{p.ownerContact}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      {p.totalRooms || 7} {isHindi ? 'कमरे' : 'Rooms'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge variant={p.isArchived ? 'neutral' : 'success'} size="sm">
                        {p.isArchived
                          ? (isHindi ? 'संग्रहीत' : 'Archived')
                          : (isHindi ? 'सक्रिय' : 'Active')}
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

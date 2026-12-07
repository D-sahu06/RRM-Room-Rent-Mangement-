'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  KeyRound,
  Search,
  DoorOpen,
  DoorClosed,
  Wrench,
  Building
} from 'lucide-react';

export default function AdminRoomsPage() {
  const { isHindi } = useLanguage();
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true);
        const res = await api.get('/rooms');
        if (res.data?.success) {
          setRooms(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load global rooms:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const filtered = rooms.filter((r) => {
    const q = search.toLowerCase();
    const matchesSearch =
      r.roomNumber?.toLowerCase().includes(q) ||
      r.propertyId?.name?.toLowerCase().includes(q) ||
      r.currentTenantId?.fullName?.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const total = rooms.length;
  const occupied = rooms.filter((r) => r.status === 'occupied').length;
  const vacant = rooms.filter((r) => r.status === 'vacant').length;

  const getStatusFilterLabel = (st: string) => {
    if (st === 'all') return isHindi ? 'सभी' : 'All';
    if (st === 'vacant') return isHindi ? 'खाली' : 'Vacant';
    if (st === 'occupied') return isHindi ? 'भरे हुए' : 'Occupied';
    if (st === 'maintenance') return isHindi ? 'रखरखाव' : 'Maintenance';
    return st;
  };

  const getStatusBadgeLabel = (st: string) => {
    if (st === 'occupied') return isHindi ? 'भरा हुआ' : 'occupied';
    if (st === 'vacant') return isHindi ? 'खाली' : 'vacant';
    if (st === 'maintenance') return isHindi ? 'रखरखाव' : 'maintenance';
    return st;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'वैश्विक कमरा इन्वेंटरी' : 'Global Room Inventory'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'सभी किराये की इकाइयों, किरायेदार आवंटनों और रिक्तियों का सिस्टम-व्यापी दृश्य।'
              : 'System-wide view of all rental units, tenant allotments, and vacancies across properties.'}
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल प्लेटफ़ॉर्म कमरे' : 'Total Platform Rooms'}
          value={total}
          icon={KeyRound}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'कुल भरे हुए कमरे' : 'Total Occupied'}
          value={occupied}
          icon={DoorClosed}
          color="emerald"
          subtitle={
            isHindi
              ? `${total ? Math.round((occupied / total) * 100) : 0}% अधिभोग दर`
              : `${total ? Math.round((occupied / total) * 100) : 0}% platform occupancy`
          }
        />
        <StatCard
          title={isHindi ? 'खाली कमरे' : 'Vacant Units'}
          value={vacant}
          icon={DoorOpen}
          color="amber"
          subtitle={isHindi ? 'किराये पर देने हेतु उपलब्ध' : 'Ready for leasing'}
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              isHindi
                ? 'कमरा नंबर, संपत्ति या किरायेदार द्वारा खोजें...'
                : 'Search room by number, property, or occupant...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto">
          {['all', 'vacant', 'occupied', 'maintenance'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {getStatusFilterLabel(st)}
            </button>
          ))}
        </div>
      </div>

      {/* Rooms Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'कमरे लोड हो रहे हैं...' : 'Loading rooms...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <KeyRound className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई कमरा नहीं मिला' : 'No rooms found'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'कमरा सं.' : 'Room No.'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'संपत्ति' : 'Property'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्रकार / मंजिल' : 'Type / Floor'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'मासिक किराया' : 'Monthly Rent'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'वर्तमान निवासी' : 'Current Resident'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((room) => (
                  <tr key={room._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      {isHindi ? `कमरा ${room.roomNumber}` : `Room ${room.roomNumber}`}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {room.propertyId?.name || '—'}
                    </td>
                    <td className="py-3.5 px-4 capitalize text-slate-500">
                      {room.roomType} • {isHindi ? `मंजिल ${room.floor}` : `Floor ${room.floor}`}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      {formatCurrency(room.monthlyRent)}
                    </td>
                    <td className="py-3.5 px-4">
                      {room.currentTenantId ? (
                        <div>
                          <p className="font-semibold text-slate-800">{room.currentTenantId.fullName}</p>
                          <p className="text-[10px] text-slate-400">{room.currentTenantId.mobileNumber}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">
                          {isHindi ? 'अनावंटित' : 'Unallotted'}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge
                        variant={
                          room.status === 'occupied'
                            ? 'success'
                            : room.status === 'vacant'
                            ? 'info'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {getStatusBadgeLabel(room.status)}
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

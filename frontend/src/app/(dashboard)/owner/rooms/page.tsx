'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  KeyRound,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Wrench,
  DoorOpen,
  DoorClosed,
  X,
  AlertCircle,
  Building
} from 'lucide-react';

export default function OwnerRoomsPage() {
  const { isHindi } = useLanguage();
  const [rooms, setRooms] = useState<any[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    propertyId: '',
    roomNumber: '',
    floor: 0,
    roomType: 'single',
    monthlyRent: '',
    securityDeposit: '',
    meterType: 'individual',
    electricityRatePerUnit: 8,
    initialMeterReading: 0,
    amenities: 'Bed, Fan, Light'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [roomsRes, propsRes] = await Promise.all([
        api.get('/rooms'),
        api.get('/properties')
      ]);
      if (roomsRes.data?.success) {
        setRooms(roomsRes.data.data);
      }
      if (propsRes.data?.success) {
        setProperties(propsRes.data.data);
        if (propsRes.data.data.length > 0 && !formData.propertyId) {
          setFormData((prev) => ({ ...prev, propertyId: propsRes.data.data[0]._id }));
        }
      }
    } catch (err: any) {
      console.error('Failed to load rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');
    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        floor: Number(formData.floor),
        monthlyRent: Number(formData.monthlyRent),
        securityDeposit: Number(formData.securityDeposit || 0),
        electricityRatePerUnit: Number(formData.electricityRatePerUnit),
        initialMeterReading: Number(formData.initialMeterReading),
        amenities: formData.amenities.split(',').map((s) => s.trim()).filter(Boolean)
      };

      const res = await api.post('/rooms', payload);
      if (res.data?.success) {
        setActionSuccess(
          isHindi ? 'कमरा सफलतापूर्वक जोड़ा गया!' : 'Room added successfully!'
        );
        setIsAddModalOpen(false);
        setFormData({
          propertyId: properties[0]?._id || '',
          roomNumber: '',
          floor: 0,
          roomType: 'single',
          monthlyRent: '',
          securityDeposit: '',
          meterType: 'individual',
          electricityRatePerUnit: 8,
          initialMeterReading: 0,
          amenities: 'Bed, Fan, Light'
        });
        fetchData();
      }
    } catch (err: any) {
      setActionError(
        err.response?.data?.message ||
          (isHindi ? 'कमरा जोड़ने में त्रुटि हुई' : 'Failed to add room')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (roomId: string, newStatus: string) => {
    try {
      await api.patch(`/rooms/${roomId}/status`, { status: newStatus });
      setRooms((prev) =>
        prev.map((r) => (r._id === roomId ? { ...r, status: newStatus } : r))
      );
    } catch (err: any) {
      alert(
        err.response?.data?.message ||
          (isHindi ? 'स्थिति बदलने में विफलता' : 'Failed to update status')
      );
    }
  };

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch =
      room.roomNumber?.toLowerCase().includes(search.toLowerCase()) ||
      room.propertyId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      room.currentTenantId?.fullName?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || room.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalRooms = rooms.length;
  const occupiedCount = rooms.filter((r) => r.status === 'occupied').length;
  const vacantCount = rooms.filter((r) => r.status === 'vacant').length;
  const maintenanceCount = rooms.filter((r) => r.status === 'maintenance').length;

  const roomFilterLabels: Record<string, { en: string; hi: string }> = {
    all: { en: 'All', hi: 'सभी' },
    vacant: { en: 'Vacant', hi: 'खाली' },
    occupied: { en: 'Occupied', hi: 'भरा हुआ' },
    maintenance: { en: 'Maintenance', hi: 'रखरखाव' }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'कमरा सूची और प्रबंधन' : 'Room Inventory'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'अपने कमरों, अधिभोग स्थिति, मासिक किराए और सबमीटर की निगरानी करें।'
              : 'Manage your rooms, occupancies, rental tariffs, and submeters.'}
          </p>
        </div>
        <button
          onClick={() => {
            setActionError('');
            setIsAddModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{isHindi ? '+ नया कमरा जोड़ें' : '+ Add New Room'}</span>
        </button>
      </div>

      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{actionSuccess}</span>
          <button onClick={() => setActionSuccess('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={isHindi ? 'कुल कमरे' : 'Total Rooms'}
          value={totalRooms}
          icon={KeyRound}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'भरे हुए कमरे' : 'Occupied'}
          value={occupiedCount}
          icon={DoorClosed}
          color="emerald"
          subtitle={
            isHindi
              ? `${totalRooms ? Math.round((occupiedCount / totalRooms) * 100) : 0}% अधिभोग`
              : `${totalRooms ? Math.round((occupiedCount / totalRooms) * 100) : 0}% occupancy`
          }
        />
        <StatCard
          title={isHindi ? 'खाली कमरे' : 'Vacant'}
          value={vacantCount}
          icon={DoorOpen}
          color="amber"
          subtitle={isHindi ? 'आवंटन हेतु उपलब्ध' : 'Available to allot'}
        />
        <StatCard
          title={isHindi ? 'रखरखाव में' : 'Under Maintenance'}
          value={maintenanceCount}
          icon={Wrench}
          color="rose"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={isHindi ? 'कमरा, प्रॉपर्टी, या किराएदार खोजें...' : 'Search by room, property, tenant...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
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
              {isHindi ? roomFilterLabels[st]?.hi || st : roomFilterLabels[st]?.en || st}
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
        ) : filteredRooms.length === 0 ? (
          <div className="py-16 text-center">
            <KeyRound className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई कमरा नहीं मिला' : 'No rooms found'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'फ़िल्टर बदलें या नया कमरा जोड़ने के लिए ऊपर दिए बटन पर क्लिक करें।'
                : 'Try adjusting your filters or click Add New Room.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'कमरा नं.' : 'Room No.'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्रॉपर्टी' : 'Property'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्रकार / मंजिल' : 'Type / Floor'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'किराया / माह' : 'Rent / Mo'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'वर्तमान किराएदार' : 'Current Tenant'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRooms.map((room) => {
                  const isOccupied = room.status === 'occupied';
                  const isVacant = room.status === 'vacant';
                  const statusLabel = isOccupied
                    ? (isHindi ? 'भरा हुआ' : 'occupied')
                    : isVacant
                    ? (isHindi ? 'खाली' : 'vacant')
                    : (isHindi ? 'रखरखाव' : 'maintenance');

                  return (
                    <tr key={room._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {isHindi ? 'कमरा' : 'Room'} {room.roomNumber}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {room.propertyId?.name || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 capitalize">
                        {room.roomType} • {isHindi ? 'मंजिल' : 'Floor'} {room.floor}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {formatCurrency(room.monthlyRent)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={isOccupied ? 'success' : isVacant ? 'info' : 'warning'}
                          size="sm"
                        >
                          {statusLabel}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {room.currentTenantId ? (
                          <div>
                            <p className="font-semibold text-slate-800">{room.currentTenantId.fullName}</p>
                            <p className="text-[10px] text-slate-400">{room.currentTenantId.mobileNumber}</p>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">
                            {isHindi ? 'कोई नहीं (खाली)' : 'None'}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        {room.status !== 'occupied' && (
                          <button
                            onClick={() =>
                              handleStatusChange(
                                room._id,
                                room.status === 'vacant' ? 'maintenance' : 'vacant'
                              )
                            }
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                          >
                            {room.status === 'vacant'
                              ? (isHindi ? 'रखरखाव में डालें' : 'Mark Maintenance')
                              : (isHindi ? 'खाली चिह्नित करें' : 'Mark Vacant')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Room Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'नया कमरा जोड़ें' : 'Add New Room'}
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleCreateRoom} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'प्रॉपर्टी चुनें *' : 'Select Property *'}
                </label>
                <select
                  required
                  value={formData.propertyId}
                  onChange={(e) => setFormData({ ...formData, propertyId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {properties.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.address?.city || 'Default'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'कमरा नंबर *' : 'Room Number *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 101, B-2"
                    value={formData.roomNumber}
                    onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'मंजिल (Floor)' : 'Floor Level'}
                  </label>
                  <input
                    type="number"
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'कमरे का प्रकार' : 'Room Type'}
                  </label>
                  <select
                    value={formData.roomType}
                    onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="single">{isHindi ? 'सिंगल रूम' : 'Single Room'}</option>
                    <option value="double">{isHindi ? 'डबल रूम' : 'Double Room'}</option>
                    <option value="shared">{isHindi ? 'शेयर्ड रूम' : 'Shared Room'}</option>
                    <option value="other">{isHindi ? 'स्टूडियो / अन्य' : 'Other / Studio'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'मासिक किराया (₹) *' : 'Monthly Rent (₹) *'}
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 5000"
                    value={formData.monthlyRent}
                    onChange={(e) => setFormData({ ...formData, monthlyRent: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'सुरक्षा जमा (₹)' : 'Security Deposit (₹)'}
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 10000"
                    value={formData.securityDeposit}
                    onChange={(e) => setFormData({ ...formData, securityDeposit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'बिजली दर (₹ / यूनिट)' : 'Power Rate (₹ / Unit)'}
                  </label>
                  <input
                    type="number"
                    value={formData.electricityRatePerUnit}
                    onChange={(e) =>
                      setFormData({ ...formData, electricityRatePerUnit: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'सुविधाएं (कॉमा से अलग करें)' : 'Amenities (comma-separated)'}
                </label>
                <input
                  type="text"
                  value={formData.amenities}
                  onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                  placeholder="Bed, Ceiling Fan, Attached Bath, Light"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50"
                >
                  {submitting
                    ? (isHindi ? 'सहेजा जा रहा है...' : 'Creating...')
                    : (isHindi ? 'कमरा सुरक्षित करें' : 'Save Room')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
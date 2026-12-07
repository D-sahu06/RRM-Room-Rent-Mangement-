'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../../lib/api';
import { Badge } from '../../../../../components/ui/Badge';
import { formatCurrency } from '../../../../../lib/utils';
import { useLanguage } from '../../../../../context/LanguageContext';
import {
  Building,
  ArrowLeft,
  MapPin,
  KeyRound,
  DoorOpen,
  DoorClosed,
  IndianRupee,
  Plus,
  Phone,
  Layers,
  Sparkles,
  Zap,
  Image as ImageIcon,
  Trash2,
  AlertCircle,
  X
} from 'lucide-react';

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const propertyId = params?.id as string;
  const { isHindi } = useLanguage();

  const [property, setProperty] = useState<any | null>(null);
  const [rooms, setRooms] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add Room Modal State
  const [isAddRoomModalOpen, setIsAddRoomModalOpen] = useState(false);
  const [roomFormData, setRoomFormData] = useState({
    roomNumber: '',
    floor: 1,
    roomType: 'single',
    monthlyRent: 5500,
    securityDeposit: 5500,
    meterType: 'submeter',
    meterNumber: '',
    electricityRatePerUnit: 8,
    initialMeterReading: 0,
    amenities: ['Attached Bathroom', 'Ceiling Fan', 'Bed & Mattress'],
    description: '',
    images: [] as string[]
  });
  const [roomError, setRoomError] = useState<string | null>(null);
  const [isSubmittingRoom, setIsSubmittingRoom] = useState(false);

  const fetchPropertyData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/properties/${propertyId}`);
      if (res.data?.success) {
        setProperty(res.data.data.property);
        setRooms(res.data.data.rooms || []);
        setStats(res.data.data.stats || null);
      }
    } catch (err: any) {
      console.error('Failed to load property details:', err);
      setError(err.response?.data?.message || 'Could not load property details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (propertyId) {
      fetchPropertyData();
    }
  }, [propertyId]);

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoomError(null);

    if (!roomFormData.roomNumber.trim()) {
      setRoomError(isHindi ? 'कमरा नंबर आवश्यक है' : 'Room number is required');
      return;
    }

    try {
      setIsSubmittingRoom(true);
      await api.post('/rooms', {
        ...roomFormData,
        propertyId
      });
      setIsAddRoomModalOpen(false);
      setRoomFormData({
        roomNumber: '',
        floor: 1,
        roomType: 'single',
        monthlyRent: 5500,
        securityDeposit: 5500,
        meterType: 'submeter',
        meterNumber: '',
        electricityRatePerUnit: 8,
        initialMeterReading: 0,
        amenities: ['Attached Bathroom', 'Ceiling Fan', 'Bed & Mattress'],
        description: '',
        images: []
      });
      await fetchPropertyData();
    } catch (err: any) {
      setRoomError(err.response?.data?.message || (isHindi ? 'कमरा जोड़ने में विफल' : 'Failed to add room'));
    } finally {
      setIsSubmittingRoom(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-500">
          {isHindi ? 'संपत्ति विवरण लोड हो रहा है...' : 'Loading property details...'}
        </p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
        <h3 className="text-base font-bold text-navy-800">
          {isHindi ? 'संपत्ति लोड करने में त्रुटि' : 'Error loading property'}
        </h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">{error || (isHindi ? 'संपत्ति नहीं मिली' : 'Property not found')}</p>
        <Link
          href="/owner/properties"
          className="px-4 py-2 rounded-xl text-xs font-bold bg-navy-800 text-white"
        >
          {isHindi ? 'वापस संपत्तियों पर जाएं' : 'Back to Properties'}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Back Button & Header */}
      <div>
        <Link
          href="/owner/properties"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-800 mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isHindi ? 'वापस संपत्तियों पर' : 'Back to Properties'}</span>
        </Link>
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100 uppercase">
                {property.propertyType}
              </span>
              <span className="text-xs text-slate-400">
                • {property.totalFloors} {isHindi ? 'मंजिलें' : 'Floors'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-navy-800 tracking-tight">
              {property.name}
            </h1>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {property.address?.building}, {property.address?.locality}, {property.address?.city},{' '}
                {property.address?.state} - {property.address?.pinCode}
              </span>
            </p>
          </div>

          <button
            onClick={() => setIsAddRoomModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all transform hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            <span>{isHindi ? '+ संपत्ति में कमरा जोड़ें' : '+ Add Room to Property'}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats for this Property */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
          <span className="text-xs text-slate-400 font-bold uppercase block">
            {isHindi ? 'कुल कमरे' : 'Total Rooms'}
          </span>
          <span className="text-2xl font-semibold text-navy-800">{stats?.totalRooms ?? 0}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
          <span className="text-xs text-blue-600 font-bold uppercase block">
            {isHindi ? 'भरा हुआ' : 'Occupied'}
          </span>
          <span className="text-2xl font-semibold text-blue-600">{stats?.occupiedRooms ?? 0}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
          <span className="text-xs text-emerald-600 font-bold uppercase block">
            {isHindi ? 'खाली' : 'Vacant'}
          </span>
          <span className="text-2xl font-semibold text-emerald-600">{stats?.vacantRooms ?? 0}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
          <span className="text-xs text-slate-500 font-bold uppercase block">
            {isHindi ? 'अपेक्षित किराया' : 'Expected Rent'}
          </span>
          <span className="text-xl font-semibold text-navy-800 truncate block mt-0.5">
            {formatCurrency(stats?.expectedRent ?? 0)}
          </span>
        </div>
      </div>

      {/* Property Photo Gallery */}
      {property.images && property.images.length > 0 && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-navy-800 mb-3 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-blue-600" />
            <span>{isHindi ? 'संपत्ति गैलरी' : 'Property Gallery'}</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {property.images.map((img: string, idx: number) => (
              <div key={idx} className="relative h-32 rounded-2xl overflow-hidden border border-slate-200 group">
                <img
                  src={img}
                  alt={`Property image ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rooms inside this property */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-navy-800">
              {property.name} {isHindi ? 'में कमरे' : 'Rooms'}
            </h3>
            <p className="text-xs text-slate-400">
              {isHindi
                ? 'इस संपत्ति में पंजीकृत सभी कमरे'
                : 'All rooms currently registered in this property'}
            </p>
          </div>
          <button
            onClick={() => setIsAddRoomModalOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>{isHindi ? 'कमरा जोड़ें' : 'Add Room'}</span>
          </button>
        </div>

        {rooms.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <KeyRound className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">
              {isHindi ? 'इस संपत्ति में अभी कोई कमरा नहीं जोड़ा गया है।' : 'No rooms added to this property yet.'}
            </p>
            <button
              onClick={() => setIsAddRoomModalOpen(true)}
              className="mt-3 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white"
            >
              {isHindi ? 'पहला कमरा जोड़ें' : 'Add First Room'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {rooms.map((room) => {
              const isOccupied = room.status === 'occupied';
              const isVacant = room.status === 'vacant';

              return (
                <div
                  key={room._id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isOccupied
                      ? 'bg-slate-50 border-slate-200'
                      : isVacant
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-amber-50/40 border-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-base font-bold text-navy-800">
                      {isHindi ? 'कमरा' : 'Room'} {room.roomNumber}
                    </span>
                    <Badge
                      variant={isOccupied ? 'info' : isVacant ? 'success' : 'warning'}
                      size="sm"
                      dot
                    >
                      {isOccupied
                        ? (isHindi ? 'भरा हुआ' : 'OCCUPIED')
                        : isVacant
                        ? (isHindi ? 'खाली' : 'VACANT')
                        : (isHindi ? 'रखरखाव' : room.status.toUpperCase())}
                    </Badge>
                  </div>

                  <div className="space-y-1 mb-3 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span>{isHindi ? 'मंजिल:' : 'Floor:'}</span>
                      <span className="font-semibold text-slate-800">
                        {isHindi ? 'मंजिल' : 'Floor'} {room.floor} ({room.roomType})
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>{isHindi ? 'किराया:' : 'Rent:'}</span>
                      <span className="font-bold text-navy-800">{formatCurrency(room.monthlyRent)}/mo</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>{isHindi ? 'सबमीटर:' : 'Submeter:'}</span>
                      <span className="font-medium text-blue-600">
                        {room.meterNumber || 'MTR-AUTO'} (₹{room.electricityRatePerUnit}/u)
                      </span>
                    </div>
                  </div>

                  {isOccupied && room.currentTenantId ? (
                    <div className="pt-2 border-t border-slate-200 text-xs">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">
                        {isHindi ? 'किराएदार' : 'Tenant'}
                      </span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {room.currentTenantId.fullName || 'Tenant'}
                      </span>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-emerald-100 flex items-center justify-between text-xs">
                      <span className="text-emerald-700 font-semibold">
                        {isHindi ? 'खाली' : 'Vacant'}
                      </span>
                      <Link
                        href={`/owner/tenants?action=new&room=${room._id}`}
                        className="font-bold text-blue-600 hover:underline"
                      >
                        {isHindi ? 'कमरा आवंटित करें →' : 'Allot Tenant →'}
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Room Modal */}
      {isAddRoomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white p-6 border-b border-slate-100 flex items-center justify-between z-10">
              <div>
                <h3 className="text-lg font-bold text-navy-800">
                  {property.name} {isHindi ? 'में कमरा जोड़ें' : 'Add Room to ' + property.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {isHindi
                    ? 'कमरा नंबर, किराया और सबमीटर विनिर्देश सेट करें'
                    : 'Configure room number, rent, and submeter specifications'}
                </p>
              </div>
              <button
                onClick={() => setIsAddRoomModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddRoom} className="p-6 space-y-4">
              {roomError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{roomError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    {isHindi ? 'कमरा नंबर / नाम *' : 'Room Number / Name *'}
                  </label>
                  <input
                    type="text"
                    value={roomFormData.roomNumber}
                    onChange={(e) => setRoomFormData({ ...roomFormData, roomNumber: e.target.value })}
                    placeholder="e.g. 104 or 301"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    {isHindi ? 'मंजिल' : 'Floor'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={roomFormData.floor}
                    onChange={(e) => setRoomFormData({ ...roomFormData, floor: parseInt(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    {isHindi ? 'कमरे का प्रकार' : 'Room Type'}
                  </label>
                  <select
                    value={roomFormData.roomType}
                    onChange={(e) => setRoomFormData({ ...roomFormData, roomType: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  >
                    <option value="single">{isHindi ? 'सिंगल' : 'Single'}</option>
                    <option value="double">{isHindi ? 'डबल' : 'Double'}</option>
                    <option value="shared">{isHindi ? 'शेयर्ड' : 'Shared'}</option>
                    <option value="other">{isHindi ? 'अन्य' : 'Other'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    {isHindi ? 'मासिक किराया (₹) *' : 'Monthly Rent (₹) *'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={roomFormData.monthlyRent}
                    onChange={(e) =>
                      setRoomFormData({ ...roomFormData, monthlyRent: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    {isHindi ? 'सुरक्षा जमा (₹)' : 'Security Deposit (₹)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={roomFormData.securityDeposit}
                    onChange={(e) =>
                      setRoomFormData({ ...roomFormData, securityDeposit: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>
              </div>

              {/* Submeter Details */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <span className="text-xs font-bold text-slate-700 block">
                  {isHindi ? 'सबमीटर और बिजली दर' : 'Submeter & Electricity'}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">
                      {isHindi ? 'मीटर नं.' : 'Meter No.'}
                    </label>
                    <input
                      type="text"
                      value={roomFormData.meterNumber}
                      onChange={(e) => setRoomFormData({ ...roomFormData, meterNumber: e.target.value })}
                      placeholder="e.g. MTR-104"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">
                      {isHindi ? 'दर (₹/यूनिट)' : 'Rate (₹/Unit)'}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={roomFormData.electricityRatePerUnit}
                      onChange={(e) =>
                        setRoomFormData({
                          ...roomFormData,
                          electricityRatePerUnit: parseFloat(e.target.value) || 8
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">
                      {isHindi ? 'प्रारंभिक रीडिंग' : 'Initial Reading'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={roomFormData.initialMeterReading}
                      onChange={(e) =>
                        setRoomFormData({
                          ...roomFormData,
                          initialMeterReading: parseFloat(e.target.value) || 0
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  {isHindi ? 'विवरण / सुविधाएं' : 'Description / Amenities Notes'}
                </label>
                <textarea
                  rows={2}
                  value={roomFormData.description}
                  onChange={(e) => setRoomFormData({ ...roomFormData, description: e.target.value })}
                  placeholder={
                    isHindi
                      ? 'स्टडी टेबल, गीजर, खिड़की व वेंटिलेशन युक्त...'
                      : 'Furnished with study table, geyser, natural ventilation...'
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddRoomModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRoom}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmittingRoom
                    ? (isHindi ? 'जोड़ा जा रहा है...' : 'Adding...')
                    : (isHindi ? 'कमरा जोड़ें' : 'Add Room')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
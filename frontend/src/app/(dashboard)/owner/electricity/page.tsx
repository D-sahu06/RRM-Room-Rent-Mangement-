'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency, formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Zap,
  Plus,
  Search,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Gauge
} from 'lucide-react';

export default function OwnerElectricityPage() {
  const { isHindi } = useLanguage();
  const [bills, setBills] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const today = new Date();
  const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // Reading form
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [prevReading, setPrevReading] = useState(0);
  const [currentReading, setCurrentReading] = useState('');
  const [ratePerUnit, setRatePerUnit] = useState(8);
  const [dueDate, setDueDate] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [billsRes, roomsRes] = await Promise.all([
        api.get('/electricity', { params: { billingMonth: selectedMonth } }),
        api.get('/rooms')
      ]);

      if (billsRes.data?.success) setBills(billsRes.data.data);
      if (roomsRes.data?.success) {
        setRooms(roomsRes.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load electricity bills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedMonth]);

  const handleRoomSelect = (roomId: string) => {
    setSelectedRoomId(roomId);
    const room = rooms.find((r) => r._id === roomId);
    if (room) {
      const prev = room.currentMeterReading ?? room.initialMeterReading ?? 0;
      setPrevReading(prev);
      setRatePerUnit(room.electricityRatePerUnit || 8);
    }
  };

  const calculatedUnits = Math.max(0, Number(currentReading || 0) - prevReading);
  const calculatedTotal = calculatedUnits * ratePerUnit;

  const handleAddReading = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (Number(currentReading) < prevReading) {
      setErrorMsg(
        isHindi
          ? 'वर्तमान रीडिंग पिछली रीडिंग से कम नहीं हो सकती'
          : 'Current reading cannot be lower than previous reading'
      );
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/electricity/reading', {
        roomId: selectedRoomId,
        billingMonth: selectedMonth,
        previousReading: prevReading,
        currentReading: Number(currentReading),
        ratePerUnit,
        dueDate: dueDate || undefined
      });

      if (res.data?.success) {
        setToastMsg(
          isHindi
            ? 'सबमीटर रीडिंग सहेजी गई और बिजली बिल सफलतापूर्वक तैयार हुआ!'
            : 'Submeter reading saved and bill generated successfully!'
        );
        setIsModalOpen(false);
        setSelectedRoomId('');
        setCurrentReading('');
        fetchData();
      }
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message ||
          (isHindi ? 'मीटर रीडिंग दर्ज करने में विफल' : 'Failed to submit meter reading')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredBills = bills.filter((b) => {
    const query = search.toLowerCase();
    return (
      b.roomId?.roomNumber?.toLowerCase().includes(query) ||
      b.tenantId?.fullName?.toLowerCase().includes(query)
    );
  });

  const totalUnits = bills.reduce((acc, b) => acc + (b.unitsConsumed || 0), 0);
  const totalBillAmount = bills.reduce((acc, b) => acc + (b.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'बिजली बिल और सबमीटर' : 'Electricity Bills & Submeters'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'मासिक सबमीटर रीडिंग दर्ज करें, खपत यूनिट्स की गणना करें और किराएदार बिजली बिल बनाएं।'
              : 'Record monthly submeter readings, calculate consumption units, and generate tenant power bills.'}
          </p>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{isHindi ? '+ नई मीटर रीडिंग दर्ज करें' : '+ Record New Meter Reading'}</span>
        </button>
      </div>

      {toastMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल खपत यूनिट्स' : 'Total Units Consumed'}
          value={`${totalUnits} kWh`}
          icon={Gauge}
          color="blue"
          subtitle={isHindi ? `${selectedMonth} के लिए` : `For ${selectedMonth}`}
        />
        <StatCard
          title={isHindi ? 'कुल बिजली बिल राशि' : 'Total Electricity Billed'}
          value={formatCurrency(totalBillAmount)}
          icon={Zap}
          color="amber"
          subtitle={isHindi ? 'सभी कमरों का कुल' : 'Across all rooms'}
        />
        <StatCard
          title={isHindi ? 'कुल दर्ज रीडिंग' : 'Total Readings Logged'}
          value={bills.length}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'सबमीटर रिकॉर्ड किए गए' : 'Submeters recorded'}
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
            placeholder={isHindi ? 'कमरा या किराएदार खोजें...' : 'Search room or tenant...'}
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
            {isHindi ? 'सबमीटर रिकॉर्ड लोड हो रहे हैं...' : 'Loading submeter logs...'}
          </div>
        ) : filteredBills.length === 0 ? (
          <div className="py-16 text-center">
            <Zap className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi
                ? `${selectedMonth} के लिए कोई बिजली बिल नहीं मिला`
                : `No electricity bills found for ${selectedMonth}`}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'इस चक्र की रीडिंग दर्ज करने के लिए नई मीटर रीडिंग दर्ज करें पर क्लिक करें।'
                : 'Click Record New Meter Reading to log readings for this cycle.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'कमरा नं.' : 'Room No.'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'किराएदार' : 'Resident Tenant'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'पिछली रीडिंग' : 'Prev Reading'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'वर्तमान रीडिंग' : 'Curr Reading'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'खपत यूनिट्स' : 'Units Used'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'दर / यूनिट' : 'Rate / Unit'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कुल राशि' : 'Total Amount'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBills.map((b) => {
                  const isPaid = b.status === 'paid';
                  return (
                    <tr key={b._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {isHindi ? 'कमरा' : 'Room'} {b.roomId?.roomNumber || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {b.tenantId?.fullName || (isHindi ? 'खाली / अनारक्षित' : 'Vacant / Unallotted')}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">
                        {b.previousReading}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                        {b.currentReading}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-blue-600">
                        {b.unitsConsumed} kWh
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        ₹{b.ratePerUnit}/{isHindi ? 'यूनिट' : 'unit'}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {formatCurrency(b.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={isPaid ? 'success' : 'warning'} size="sm">
                          {isPaid
                            ? (isHindi ? 'चुकाया गया (Paid)' : 'paid')
                            : (isHindi ? 'बाकी (Unpaid)' : 'unpaid')}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Reading Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'मीटर रीडिंग दर्ज करें' : 'Record Meter Reading'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleAddReading} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'कमरा चुनें *' : 'Select Room *'}
                </label>
                <select
                  required
                  value={selectedRoomId}
                  onChange={(e) => handleRoomSelect(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">{isHindi ? '-- कमरा चुनें --' : '-- Choose Room --'}</option>
                  {rooms.map((r) => (
                    <option key={r._id} value={r._id}>
                      {isHindi ? 'कमरा' : 'Room'} {r.roomNumber} ({r.currentTenantId ? r.currentTenantId.fullName : (isHindi ? 'खाली' : 'Vacant')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'पिछली यूनिट' : 'Previous Unit'}
                  </label>
                  <input
                    type="number"
                    disabled
                    value={prevReading}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'वर्तमान यूनिट *' : 'Current Unit *'}
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 145"
                    value={currentReading}
                    onChange={(e) => setCurrentReading(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'दर (₹ / यूनिट)' : 'Rate (₹ / Unit)'}
                  </label>
                  <input
                    type="number"
                    value={ratePerUnit}
                    onChange={(e) => setRatePerUnit(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'भुगतान की अंतिम तिथि' : 'Payment Due Date'}
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* Calculated Summary Card */}
              <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-blue-700 font-medium">
                    {isHindi ? 'गणना की गई खपत' : 'Calculated Consumption'}
                  </p>
                  <p className="text-base font-semibold text-blue-900">{calculatedUnits} kWh</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-blue-700 font-medium">
                    {isHindi ? 'कुल बिल राशि' : 'Total Bill Amount'}
                  </p>
                  <p className="text-base font-semibold text-blue-900">{formatCurrency(calculatedTotal)}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting || !selectedRoomId || !currentReading}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50"
                >
                  {submitting
                    ? (isHindi ? 'सहेजा जा रहा है...' : 'Saving...')
                    : (isHindi ? 'बिजली बिल बनाएं' : 'Generate Power Bill')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
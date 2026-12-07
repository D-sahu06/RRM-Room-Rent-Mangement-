'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate, formatCurrency } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Wrench,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  X,
  UserCheck,
  IndianRupee
} from 'lucide-react';

export default function OwnerMaintenancePage() {
  const { isHindi } = useLanguage();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [newStatus, setNewStatus] = useState('in_progress');
  const [repairCost, setRepairCost] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await api.get('/maintenance');
      if (res.data?.success) {
        setRequests(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load maintenance tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    try {
      setSubmitting(true);
      const res = await api.patch(`/maintenance/${selectedTicket._id}/status`, {
        status: newStatus,
        repairCost: Number(repairCost || 0),
        assignedTo,
        ownerRemarks: remarks
      });

      if (res.data?.success) {
        setToastMsg(
          isHindi
            ? 'मरम्मत टिकट सफलतापूर्वक अपडेट किया गया!'
            : 'Maintenance ticket updated successfully!'
        );
        setSelectedTicket(null);
        fetchTickets();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || (isHindi ? 'टिकट अपडेट करने में विफल' : 'Failed to update ticket'));
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = requests.filter((r) => {
    const query = search.toLowerCase();
    const matchesSearch =
      r.description?.toLowerCase().includes(query) ||
      r.category?.toLowerCase().includes(query) ||
      r.tenantId?.fullName?.toLowerCase().includes(query) ||
      r.roomId?.roomNumber?.toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingCount = requests.filter((r) => r.status !== 'completed' && r.status !== 'rejected').length;
  const completedCount = requests.filter((r) => r.status === 'completed').length;
  const totalCost = requests.reduce((acc, r) => acc + (r.repairCost || 0), 0);

  const maintenanceFilterTabs: Record<string, { en: string; hi: string }> = {
    all: { en: 'All', hi: 'सभी' },
    submitted: { en: 'Submitted', hi: 'दर्ज' },
    pending: { en: 'Pending', hi: 'लंबित' },
    in_progress: { en: 'In Progress', hi: 'प्रक्रिया में' },
    completed: { en: 'Completed', hi: 'पूर्ण' },
    rejected: { en: 'Rejected', hi: 'अस्वीकृत' }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'संपत्ति रखरखाव एवं मरम्मत' : 'Property Maintenance & Repairs'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'प्लंबिंग, वायरिंग व अन्य मरम्मत संबंधी कार्य ट्रैक करें, तकनीशियन नियुक्त करें और खर्चों का हिसाब रखें।'
              : 'Track plumbing, electrical, and appliance issues reported by residents, assign technicians, and track expenses.'}
          </p>
        </div>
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
          title={isHindi ? 'सक्रिय मरम्मत कार्य' : 'Active Repair Tasks'}
          value={pendingCount}
          icon={Wrench}
          color="amber"
          subtitle={isHindi ? 'कार्रवाई की आवश्यकता' : 'Needing attention'}
        />
        <StatCard
          title={isHindi ? 'पूर्ण मरम्मत कार्य' : 'Repairs Completed'}
          value={completedCount}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'कार्य संपन्न' : 'Work finished'}
        />
        <StatCard
          title={isHindi ? 'कुल मरम्मत खर्च' : 'Total Incurred Expense'}
          value={formatCurrency(totalCost)}
          icon={IndianRupee}
          color="blue"
          subtitle={isHindi ? 'कुल मरम्मत लागत' : 'Total repair costs'}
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
                ? 'समस्या, तकनीशियन, कमरा या किराएदार खोजें...'
                : 'Search repairs by issue, technician, room, tenant...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto">
          {['all', 'submitted', 'pending', 'in_progress', 'completed', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isHindi ? maintenanceFilterTabs[st]?.hi || st : maintenanceFilterTabs[st]?.en || st}
            </button>
          ))}
        </div>
      </div>

      {/* Maintenance Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'मरम्मत टिकट लोड हो रहे हैं...' : 'Loading maintenance tickets...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Wrench className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई मरम्मत टिकट नहीं मिला' : 'No maintenance tickets found'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'किराएदारों द्वारा दर्ज की गई मरम्मत समस्याएं यहाँ दिखाई देंगी।'
                : 'Tenant maintenance requests will appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'दिनांक' : 'Date'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कमरा / किराएदार' : 'Room / Tenant'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'श्रेणी' : 'Category'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'समस्या का विवरण' : 'Issue Description'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'नियुक्त तकनीशियन' : 'Assigned To'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'मरम्मत लागत' : 'Repair Cost'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्रवाई' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => {
                  const statusMap: Record<string, { en: string; hi: string; variant: 'success' | 'danger' | 'warning' }> = {
                    completed: { en: 'Completed', hi: 'पूर्ण (Completed)', variant: 'success' },
                    rejected: { en: 'Rejected', hi: 'अस्वीकृत (Rejected)', variant: 'danger' },
                    in_progress: { en: 'In Progress', hi: 'प्रक्रिया में', variant: 'warning' },
                    pending: { en: 'Pending', hi: 'लंबित (Pending)', variant: 'warning' },
                    submitted: { en: 'Submitted', hi: 'दर्ज (Submitted)', variant: 'warning' }
                  };
                  const currentSt = statusMap[r.status] || {
                    en: r.status,
                    hi: r.status,
                    variant: 'warning'
                  };

                  return (
                    <tr key={r._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 text-slate-500">
                        {formatDate(r.createdAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-navy-800">
                          {isHindi ? 'कमरा' : 'Room'} {r.roomId?.roomNumber || '—'}
                        </div>
                        <div className="text-[10px] text-slate-500">{r.tenantId?.fullName}</div>
                      </td>
                      <td className="py-3.5 px-4 capitalize font-semibold text-slate-700">
                        {r.category.replace('_', ' ')}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs truncate text-slate-600" title={r.description}>
                        {r.description}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {r.assignedTo || (
                          <span className="text-slate-400 italic">
                            {isHindi ? 'अनिरूपित' : 'Unassigned'}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {r.repairCost ? formatCurrency(r.repairCost) : '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={currentSt.variant} size="sm">
                          {isHindi ? currentSt.hi : currentSt.en}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedTicket(r);
                            setNewStatus(r.status);
                            setAssignedTo(r.assignedTo || '');
                            setRepairCost(String(r.repairCost || ''));
                            setRemarks(r.ownerRemarks || '');
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-navy-800 transition-colors"
                        >
                          {isHindi ? 'अपडेट करें' : 'Update'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Update Ticket Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'मरम्मत टिकट अपडेट करें' : 'Update Maintenance Ticket'}
              </h2>
              <button
                onClick={() => setSelectedTicket(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <p>
                <strong>{isHindi ? 'कमरा:' : 'Room:'}</strong> {isHindi ? 'कमरा' : 'Room'}{' '}
                {selectedTicket.roomId?.roomNumber}
              </p>
              <p>
                <strong>{isHindi ? 'समस्या:' : 'Issue:'}</strong> {selectedTicket.category}
              </p>
              <p className="mt-1 text-slate-600 italic">"{selectedTicket.description}"</p>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'स्थिति' : 'Status'}
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="submitted">{isHindi ? 'दर्ज (Submitted)' : 'Submitted'}</option>
                  <option value="pending">{isHindi ? 'तकनीशियन का इंतजार' : 'Pending Technician'}</option>
                  <option value="in_progress">{isHindi ? 'प्रक्रिया में (In Progress)' : 'In Progress'}</option>
                  <option value="completed">{isHindi ? 'पूर्ण / ठीक हो गया (Completed)' : 'Completed / Fixed'}</option>
                  <option value="rejected">{isHindi ? 'अस्वीकृत (Rejected)' : 'Rejected'}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'तकनीशियन / किसे सौंपा गया' : 'Technician / Assigned To'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Electrician"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'मरम्मत खर्च (₹)' : 'Repair Cost (₹)'}
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={repairCost}
                    onChange={(e) => setRepairCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'टिप्पणी / विवरण' : 'Remarks'}
                </label>
                <textarea
                  rows={2}
                  placeholder={
                    isHindi
                      ? 'उदा. पंखे का कैपेसिटर बदला गया; सही चल रहा है।'
                      : 'e.g. Fan capacitor replaced; works fine.'
                  }
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50"
                >
                  {submitting
                    ? (isHindi ? 'सहेजा जा रहा है...' : 'Saving...')
                    : (isHindi ? 'टिकट अपडेट करें' : 'Update Ticket')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
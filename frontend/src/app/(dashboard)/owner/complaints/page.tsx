'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  MessageSquareWarning,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  X,
  MessageSquare,
  ShieldAlert
} from 'lucide-react';

export default function OwnerComplaintsPage() {
  const { isHindi } = useLanguage();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Status modal
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [newStatus, setNewStatus] = useState('in_progress');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.get('/complaints');
      if (res.data?.success) {
        setComplaints(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    try {
      setSubmitting(true);
      const res = await api.patch(`/complaints/${selectedComplaint._id}/status`, {
        status: newStatus,
        ownerRemarks: remarks
      });

      if (res.data?.success) {
        setToastMsg(
          isHindi
            ? 'शिकायत की स्थिति सफलतापूर्वक अपडेट की गई!'
            : 'Complaint status updated successfully!'
        );
        setSelectedComplaint(null);
        fetchComplaints();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || (isHindi ? 'स्थिति अपडेट करने में विफल' : 'Failed to update complaint'));
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = complaints.filter((c) => {
    const query = search.toLowerCase();
    const matchesSearch =
      c.description?.toLowerCase().includes(query) ||
      c.category?.toLowerCase().includes(query) ||
      c.tenantId?.fullName?.toLowerCase().includes(query) ||
      c.roomId?.roomNumber?.toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openCount = complaints.filter((c) => c.status !== 'resolved' && c.status !== 'rejected').length;
  const resolvedCount = complaints.filter((c) => c.status === 'resolved').length;

  const complaintFilterLabels: Record<string, { en: string; hi: string }> = {
    all: { en: 'All', hi: 'सभी' },
    submitted: { en: 'Submitted', hi: 'दर्ज' },
    under_review: { en: 'Under Review', hi: 'समीक्षाधीन' },
    in_progress: { en: 'In Progress', hi: 'प्रक्रिया में' },
    resolved: { en: 'Resolved', hi: 'हल हो गया' },
    rejected: { en: 'Rejected', hi: 'अस्वीकृत' }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'किराएदार शिकायतें और मुद्दे' : 'Tenant Complaints & Grievances'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'आवासीय समस्याएं, शोरगुल, साफ-सफाई और किराएदारों की शिकायतों का समाधान करें।'
              : 'Resolve residential issues, noise disputes, common area cleanliness, and tenant requests.'}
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
          title={isHindi ? 'सक्रिय शिकायतें' : 'Active Grievances'}
          value={openCount}
          icon={AlertCircle}
          color="amber"
          subtitle={isHindi ? 'समाधान हेतु लंबित' : 'Pending resolution'}
        />
        <StatCard
          title={isHindi ? 'हल किए गए मुद्दे' : 'Resolved Issues'}
          value={resolvedCount}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'सफलतापूर्वक बंद' : 'Successfully closed'}
        />
        <StatCard
          title={isHindi ? 'कुल टिकट' : 'Total Tickets'}
          value={complaints.length}
          icon={MessageSquareWarning}
          color="blue"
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
                ? 'शिकायत विवरण, कमरा या किराएदार खोजें...'
                : 'Search complaints by description, room, tenant...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto">
          {['all', 'submitted', 'under_review', 'in_progress', 'resolved', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isHindi ? complaintFilterLabels[st]?.hi || st : complaintFilterLabels[st]?.en || st}
            </button>
          ))}
        </div>
      </div>

      {/* Complaints Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'शिकायतें लोड हो रही हैं...' : 'Loading complaints...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <MessageSquareWarning className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई शिकायत नहीं मिली' : 'No complaints found'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'किराएदारों द्वारा दर्ज की गई शिकायतें यहाँ दिखाई देंगी।'
                : 'Grievances filed by tenants will show up here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'दिनांक' : 'Date'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'किराएदार / कमरा' : 'Tenant / Room'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'श्रेणी' : 'Category'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'विवरण' : 'Description'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्राथमिकता' : 'Priority'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्रवाई' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => {
                  const statusMap: Record<string, { en: string; hi: string; variant: 'success' | 'danger' | 'warning' }> = {
                    resolved: { en: 'Resolved', hi: 'हल हो गया', variant: 'success' },
                    rejected: { en: 'Rejected', hi: 'अस्वीकृत', variant: 'danger' },
                    in_progress: { en: 'In Progress', hi: 'प्रक्रिया में', variant: 'warning' },
                    under_review: { en: 'Under Review', hi: 'समीक्षाधीन', variant: 'warning' },
                    submitted: { en: 'Submitted', hi: 'दर्ज', variant: 'warning' }
                  };
                  const currentSt = statusMap[c.status] || {
                    en: c.status,
                    hi: c.status,
                    variant: 'warning'
                  };

                  const priorityLabel =
                    c.priority === 'urgent'
                      ? (isHindi ? 'अति आवश्यक' : 'urgent')
                      : c.priority === 'high'
                      ? (isHindi ? 'उच्च' : 'high')
                      : (isHindi ? 'सामान्य' : c.priority);

                  return (
                    <tr key={c._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 text-slate-500">
                        {formatDate(c.createdAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-navy-800">{c.tenantId?.fullName}</div>
                        <div className="text-[10px] text-blue-600 font-semibold">
                          {isHindi ? 'कमरा' : 'Room'} {c.roomId?.roomNumber || '—'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 capitalize font-semibold text-slate-700">
                        {c.category.replace('_', ' ')}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs truncate text-slate-600" title={c.description}>
                        {c.description}
                        {c.ownerRemarks && (
                          <p className="text-[10px] text-emerald-700 mt-0.5 italic">
                            {isHindi ? 'मालिक:' : 'Owner:'} {c.ownerRemarks}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            c.priority === 'urgent'
                              ? 'bg-rose-100 text-rose-700'
                              : c.priority === 'high'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {priorityLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={currentSt.variant} size="sm">
                          {isHindi ? currentSt.hi : currentSt.en}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedComplaint(c);
                            setNewStatus(c.status);
                            setRemarks(c.ownerRemarks || '');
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

      {/* Update Status Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'शिकायत की स्थिति अपडेट करें' : 'Update Grievance Status'}
              </h2>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <p>
                <strong>{isHindi ? 'किराएदार:' : 'Tenant:'}</strong> {selectedComplaint.tenantId?.fullName}
              </p>
              <p>
                <strong>{isHindi ? 'श्रेणी:' : 'Category:'}</strong> {selectedComplaint.category}
              </p>
              <p className="mt-1 text-slate-600 italic">"{selectedComplaint.description}"</p>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'नई स्थिति' : 'New Status'}
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="submitted">{isHindi ? 'दर्ज (Submitted)' : 'Submitted'}</option>
                  <option value="under_review">{isHindi ? 'समीक्षाधीन (Under Review)' : 'Under Review'}</option>
                  <option value="in_progress">{isHindi ? 'प्रक्रिया में (In Progress)' : 'In Progress / Taking Action'}</option>
                  <option value="resolved">{isHindi ? 'हल हो गया (Resolved)' : 'Resolved'}</option>
                  <option value="rejected">{isHindi ? 'अस्वीकृत (Rejected)' : 'Rejected / Invalid'}</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'मालिक की टिप्पणी / समाधान विवरण' : 'Owner Remarks / Resolution Notes'}
                </label>
                <textarea
                  rows={3}
                  placeholder={
                    isHindi
                      ? 'उदा. किराएदार से बात की गई और समस्या का समाधान कर दिया गया।'
                      : 'e.g. Spoke with resident; warning issued or problem resolved.'
                  }
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedComplaint(null)}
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
                    ? (isHindi ? 'अपडेट हो रहा है...' : 'Updating...')
                    : (isHindi ? 'स्थिति सहेजें' : 'Save Status')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
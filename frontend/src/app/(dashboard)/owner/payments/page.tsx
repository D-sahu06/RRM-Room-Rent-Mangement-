'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency, formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  QrCode,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Check,
  X,
  AlertCircle,
  FileText,
  User,
  ShieldCheck,
  Banknote,
  Edit,
  Trash2,
  Copy,
  Save,
  Info
} from 'lucide-react';

export default function OwnerPaymentsPage() {
  const { isHindi } = useLanguage();
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Reject modal
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // UPI QR Code Management Modal
  const [isUpiModalOpen, setIsUpiModalOpen] = useState(false);
  const [upiForm, setUpiForm] = useState({
    upiId: '',
    upiDisplayName: '',
    paymentInstructions: ''
  });
  const [savingUpi, setSavingUpi] = useState(false);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/payments');
      if (res.data?.success) {
        setPayments(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOwnerUpi = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data?.success && res.data.user) {
        const u = res.data.user;
        setUpiForm({
          upiId: u.ownerProfile?.upiId || '',
          upiDisplayName: u.ownerProfile?.upiDisplayName || u.name || '',
          paymentInstructions: u.ownerProfile?.paymentInstructions || ''
        });
      }
    } catch (err) {
      console.error('Failed to load owner profile:', err);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchOwnerUpi();
  }, []);

  const handleVerify = async (paymentId: string) => {
    try {
      const res = await api.patch(`/payments/${paymentId}/verify`, { status: 'verified' });
      if (res.data?.success) {
        setToastMsg(
          isHindi
            ? 'भुगतान सत्यापित कर लिया गया और आधिकारिक रसीद जारी हुई!'
            : 'Payment verified and official receipt generated!'
        );
        fetchPayments();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || (isHindi ? 'सत्यापन विफल रहा' : 'Verification failed'));
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingId) return;
    try {
      setSubmitting(true);
      const res = await api.patch(`/payments/${rejectingId}/verify`, {
        status: 'rejected',
        notes: rejectReason
      });
      if (res.data?.success) {
        setToastMsg(isHindi ? 'भुगतान अस्वीकार कर दिया गया।' : 'Payment rejected.');
        setRejectingId(null);
        setRejectReason('');
        fetchPayments();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || (isHindi ? 'अस्वीकृति विफल रही' : 'Rejection failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingUpi(true);
      const res = await api.put('/auth/profile', {
        ownerProfile: {
          upiId: upiForm.upiId.trim(),
          upiDisplayName: upiForm.upiDisplayName.trim(),
          paymentInstructions: upiForm.paymentInstructions.trim()
        }
      });
      if (res.data?.success) {
        setToastMsg(
          isHindi
            ? 'मकान मालिक UPI QR कोड विवरण सफलतापूर्वक सुरक्षित हुआ!'
            : 'Landlord UPI QR Code settings saved successfully!'
        );
        setIsUpiModalOpen(false);
        fetchOwnerUpi();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || (isHindi ? 'UPI सेटिंग्स सुरक्षित करने में विफल' : 'Failed to update UPI settings'));
    } finally {
      setSavingUpi(false);
    }
  };

  const handleDeleteUpi = async () => {
    const msg = isHindi
      ? 'क्या आप सचमुच अपने UPI विवरण हटाना चाहते हैं? किराएदार तब तक कस्टम UPI QR कोड नहीं देख पाएंगे जब तक आप इसे पुनः सेट नहीं करते।'
      : 'Are you sure you want to remove your UPI details? Tenants will not see a custom UPI QR code until you set it again.';
    const confirmed = window.confirm(msg);
    if (!confirmed) return;

    try {
      setSavingUpi(true);
      const res = await api.put('/auth/profile', {
        ownerProfile: {
          upiId: '',
          upiDisplayName: '',
          paymentInstructions: ''
        }
      });
      if (res.data?.success) {
        setUpiForm({ upiId: '', upiDisplayName: '', paymentInstructions: '' });
        setToastMsg(isHindi ? 'UPI QR विवरण हटा दिया गया।' : 'UPI QR details removed.');
        setIsUpiModalOpen(false);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || (isHindi ? 'विवरण हटाने में विफलता' : 'Failed to remove UPI details'));
    } finally {
      setSavingUpi(false);
    }
  };

  const filteredPayments = payments.filter((p) => {
    const query = search.toLowerCase();
    const matchesSearch =
      p.transactionReference?.toLowerCase().includes(query) ||
      p.tenantId?.fullName?.toLowerCase().includes(query) ||
      p.roomId?.roomNumber?.toLowerCase().includes(query) ||
      p.paymentMethod?.toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingCount = payments.filter(
    (p) => p.status === 'pending_verification' || p.status === 'payment_submitted'
  ).length;
  const verifiedCount = payments.filter((p) => p.status === 'verified').length;
  const verifiedTotal = payments
    .filter((p) => p.status === 'verified')
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  // Dynamic preview QR URI
  const previewUpiUri = upiForm.upiId
    ? `upi://pay?pa=${encodeURIComponent(upiForm.upiId)}&pn=${encodeURIComponent(
        upiForm.upiDisplayName || 'Landlord'
      )}&cu=INR`
    : '';
  const previewQrUrl = upiForm.upiId
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(previewUpiUri)}`
    : '';

  const filterTabs: Record<string, { en: string; hi: string }> = {
    all: { en: 'All', hi: 'सभी' },
    pending_verification: { en: 'Pending Verification', hi: 'सत्यापन बाकी' },
    verified: { en: 'Verified', hi: 'सत्यापित' },
    rejected: { en: 'Rejected', hi: 'अस्वीकृत' }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'भुगतान और बकाया सत्यापन' : 'Payments & Dues Verification'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'ऑनलाइन UPI ट्रांसफर और नकद भुगतानों की जांच करें, संदर्भ सत्यापित करें और रसीद जारी करें।'
              : 'Review online UPI transfers and Cash in Hand submissions, verify references, and issue official receipts.'}
          </p>
        </div>
        <button
          onClick={() => setIsUpiModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
        >
          <QrCode className="w-4 h-4" />
          <span>{isHindi ? 'UPI QR कोड प्रबंधित करें' : 'Manage UPI QR Code'}</span>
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
          title={isHindi ? 'सत्यापन हेतु लंबित' : 'Pending Verifications'}
          value={pendingCount}
          icon={Clock}
          color="amber"
          subtitle={isHindi ? 'मालिक की कार्रवाई का इंतजार' : 'Awaiting owner action'}
        />
        <StatCard
          title={isHindi ? 'कुल स्वीकृत भुगतान' : 'Total Approved Payments'}
          value={formatCurrency(verifiedTotal)}
          icon={CheckCircle2}
          color="emerald"
          subtitle={
            isHindi
              ? `${verifiedCount} लेनदेन सत्यापित हुए`
              : `${verifiedCount} transactions verified`
          }
        />
        <StatCard
          title={isHindi ? 'सभी लेनदेन' : 'All Transactions'}
          value={payments.length}
          icon={QrCode}
          color="blue"
          subtitle={isHindi ? 'कुल लेजर रिकॉर्ड' : 'Total ledger records'}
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
                ? 'UTR संदर्भ, नकद टिप्पणी, किराएदार या कमरा खोजें...'
                : 'Search by UTR reference, cash notes, tenant, or room...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto">
          {['all', 'pending_verification', 'verified', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isHindi ? filterTabs[st]?.hi || st : filterTabs[st]?.en || st}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'भुगतान लेजर लोड हो रहा है...' : 'Loading payments ledger...'}
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="py-16 text-center">
            <QrCode className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई भुगतान लेनदेन नहीं मिला' : 'No payment transactions found'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'किराएदार द्वारा भेजे गए UPI और नकद भुगतान सत्यापन के लिए यहाँ दिखाई देंगे।'
                : 'Tenant UPI submissions and Cash payments will appear here for verification.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'दिनांक' : 'Date'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'माध्यम' : 'Method'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'किराएदार / कमरा' : 'Tenant / Room'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'संदर्भ / नकद विवरण' : 'Reference / Cash Details'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'बिल प्रकार' : 'Bill Type'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'राशि' : 'Amount'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((p) => {
                  const isPending =
                    p.status === 'pending_verification' || p.status === 'payment_submitted';
                  const isCash = p.paymentMethod === 'cash';

                  const statusMap: Record<string, { en: string; hi: string; variant: 'success' | 'warning' | 'danger' }> = {
                    verified: { en: 'Verified', hi: 'सत्यापित (Verified)', variant: 'success' },
                    pending_verification: { en: 'Pending', hi: 'लंबित (Pending)', variant: 'warning' },
                    payment_submitted: { en: 'Submitted', hi: 'प्रस्तुत (Submitted)', variant: 'warning' },
                    rejected: { en: 'Rejected', hi: 'अस्वीकृत (Rejected)', variant: 'danger' }
                  };
                  const currentSt = statusMap[p.status] || {
                    en: p.status,
                    hi: p.status,
                    variant: 'warning'
                  };

                  return (
                    <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 text-slate-500">
                        {formatDate(p.paymentDate || p.createdAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        {isCash ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <Banknote className="w-3.5 h-3.5" /> {isHindi ? 'नकद (CASH)' : 'CASH'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                            <QrCode className="w-3.5 h-3.5" /> UPI
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-navy-800">{p.tenantId?.fullName}</div>
                        <div className="text-[10px] text-slate-400">
                          {isHindi ? 'कमरा' : 'Room'} {p.roomId?.roomNumber || '—'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-slate-700">
                          {p.transactionReference || 'N/A'}
                        </div>
                        {p.notes && (
                          <div className="text-[11px] text-slate-500 italic max-w-xs truncate" title={p.notes}>
                            {p.notes}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 capitalize font-medium">
                        {p.billType === 'rent'
                          ? (isHindi ? 'किराया' : 'Rent')
                          : p.billType === 'electricity'
                          ? (isHindi ? 'बिजली' : 'Electricity')
                          : p.billType}{' '}
                        {p.billingMonth && `(${p.billingMonth})`}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={currentSt.variant} size="sm">
                          {isHindi ? currentSt.hi : currentSt.en}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {isPending ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleVerify(p._id)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{isHindi ? 'पुष्टि करें' : 'Verify'}</span>
                            </button>
                            <button
                              onClick={() => setRejectingId(p._id)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>{isHindi ? 'अस्वीकार करें' : 'Reject'}</span>
                            </button>
                          </div>
                        ) : p.status === 'verified' && p.receiptId ? (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            {isHindi ? 'रसीद जारी' : 'Receipt Issued'}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {isHindi ? 'संग्रहीत' : 'Archived'}
                          </span>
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

      {/* Reject Modal */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <h2 className="text-base font-bold text-navy-800">
              {isHindi ? 'भुगतान अस्वीकार करें' : 'Reject Payment'}
            </h2>
            <form onSubmit={handleReject} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'अस्वीकृति का कारण *' : 'Reason for Rejection *'}
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder={
                    isHindi
                      ? 'उदा. अमान्य UTR संदर्भ या खाते में राशि प्राप्त नहीं हुई।'
                      : 'e.g. Invalid UTR reference or amount not received in account.'
                  }
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectingId(null)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm"
                >
                  {submitting
                    ? (isHindi ? 'अस्वीकार हो रहा है...' : 'Rejecting...')
                    : (isHindi ? 'अस्वीकृति की पुष्टि करें' : 'Confirm Reject')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPI QR Code Management Modal */}
      {isUpiModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-navy-800">
                    {isHindi ? 'मकान मालिक UPI QR कोड प्रबंधित करें' : 'Manage Landlord UPI QR Code'}
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {isHindi ? 'किराया भुगतान के लिए किराएदार यह कोड स्कैन करेंगे' : 'Configure what tenants scan when paying rent'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsUpiModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live QR Preview */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              {previewQrUrl ? (
                <div className="w-32 h-32 bg-white rounded-xl p-2 border border-slate-200 shadow-inner flex-shrink-0 flex items-center justify-center">
                  <img src={previewQrUrl} alt="UPI QR" className="w-full h-full object-contain" />
                </div>
              ) : (
                <div className="w-32 h-32 bg-slate-200/70 rounded-xl border-2 border-dashed border-slate-300 flex-shrink-0 flex items-center justify-center text-slate-400">
                  <QrCode className="w-10 h-10" />
                </div>
              )}

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">
                  {isHindi ? 'सक्रिय QR पूर्वावलोकन' : 'Active QR Preview'}
                </span>
                <p className="font-bold text-navy-800 text-sm">
                  {upiForm.upiDisplayName || (isHindi ? 'मकान मालिक का नाम' : 'Landlord Display Name')}
                </p>
                <p className="font-mono text-xs text-slate-600 font-semibold">
                  {upiForm.upiId || (isHindi ? 'कोई UPI ID सेट नहीं है' : 'No UPI ID configured')}
                </p>
                <p className="text-[11px] text-slate-400">
                  {isHindi
                    ? 'किराएदार सीधे आपके बैंक खाते में किराया ट्रांसफर करने के लिए इसे स्कैन करेंगे।'
                    : 'Tenants will scan this code to transfer rent directly to your bank account.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveUpi} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'प्राप्तकर्ता का नाम *' : 'Landlord Payee Display Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shivcharan Sahu"
                  value={upiForm.upiDisplayName}
                  onChange={(e) => setUpiForm({ ...upiForm, upiDisplayName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'UPI ID / VPA *' : 'UPI ID / VPA *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 7869135957@upi or sahu@oksbi"
                  value={upiForm.upiId}
                  onChange={(e) => setUpiForm({ ...upiForm, upiId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  {isHindi
                    ? 'BHIM, Google Pay, PhonePe, या Paytm से अपनी सत्यापित UPI ID दर्ज करें।'
                    : 'Enter your verified UPI ID from BHIM, Google Pay, PhonePe, or Paytm.'}
                </p>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'भुगतान निर्देश (वैकल्पिक)' : 'Payment Instructions (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder={
                    isHindi
                      ? 'उदा. भुगतान के बाद स्क्रीनशॉट या UTR संदर्भ साझा करें'
                      : 'e.g. After paying, please share transaction ID or receipt'
                  }
                  value={upiForm.paymentInstructions}
                  onChange={(e) => setUpiForm({ ...upiForm, paymentInstructions: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                {upiForm.upiId ? (
                  <button
                    type="button"
                    onClick={handleDeleteUpi}
                    disabled={savingUpi}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isHindi ? 'UPI विवरण हटाएं' : 'Delete / Clear UPI'}</span>
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsUpiModalOpen(false)}
                    className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    {isHindi ? 'रद्द करें' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={savingUpi}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>
                      {savingUpi
                        ? (isHindi ? 'सहेज रहे हैं...' : 'Saving...')
                        : (isHindi ? 'सुरक्षित करें' : 'Save & Update')}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
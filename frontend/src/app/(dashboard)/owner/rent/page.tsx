'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency, formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  CreditCard,
  Plus,
  Search,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  FileText,
  DollarSign
} from 'lucide-react';

export default function OwnerRentPage() {
  const { isHindi } = useLanguage();
  const [bills, setBills] = useState<any[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Month selector (default current month)
  const today = new Date();
  const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);

  // Modals
  const [isGenModalOpen, setIsGenModalOpen] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [payAmount, setPayAmount] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Generate form
  const [genPropertyId, setGenPropertyId] = useState('');
  const [genDueDate, setGenDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchBills = async () => {
    try {
      setLoading(true);
      const [billsRes, propsRes] = await Promise.all([
        api.get('/rent', { params: { billingMonth: selectedMonth } }),
        api.get('/properties')
      ]);

      if (billsRes.data?.success) setBills(billsRes.data.data);
      if (propsRes.data?.success) {
        setProperties(propsRes.data.data);
        if (propsRes.data.data.length > 0 && !genPropertyId) {
          setGenPropertyId(propsRes.data.data[0]._id);
        }
      }
    } catch (err: any) {
      console.error('Failed to load rent bills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [selectedMonth]);

  const handleGenerateBills = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setSubmitting(true);
      const res = await api.post('/rent/generate', {
        propertyId: genPropertyId,
        billingMonth: selectedMonth,
        dueDate: genDueDate || undefined
      });

      if (res.data?.success) {
        setToastMsg(
          res.data.message ||
            (isHindi ? 'किराया बिल सफलतापूर्वक तैयार किए गए!' : 'Bills generated successfully!')
        );
        setIsGenModalOpen(false);
        fetchBills();
      }
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message ||
          (isHindi ? 'बिल बनाने में त्रुटि हुई' : 'Failed to generate bills')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBill) return;
    try {
      setSubmitting(true);
      const res = await api.post(`/rent/${selectedBill._id}/pay`, {
        amount: Number(payAmount),
        paymentMethod: 'cash',
        notes: paymentNotes || 'Cash received by owner'
      });

      if (res.data?.success) {
        setToastMsg(
          isHindi ? 'नकद भुगतान सफलतापूर्वक दर्ज किया गया!' : 'Payment recorded successfully!'
        );
        setIsPayModalOpen(false);
        setSelectedBill(null);
        setPayAmount('');
        setPaymentNotes('');
        fetchBills();
      }
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message ||
          (isHindi ? 'भुगतान दर्ज करने में विफलता' : 'Failed to record payment')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredBills = bills.filter((bill) => {
    const matchesSearch =
      bill.tenantId?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      bill.roomId?.roomNumber?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || bill.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalBilled = bills.reduce((acc, b) => acc + (b.totalAmount || 0), 0);
  const totalCollected = bills.reduce((acc, b) => acc + (b.amountPaid || 0), 0);
  const totalPending = bills.reduce((acc, b) => acc + (b.remainingBalance || 0), 0);

  const filterLabels: Record<string, { en: string; hi: string }> = {
    all: { en: 'All', hi: 'सभी' },
    unpaid: { en: 'Unpaid', hi: 'बाकी (Unpaid)' },
    partially_paid: { en: 'Partially Paid', hi: 'आंशिक भुगतान' },
    paid: { en: 'Paid', hi: 'पूर्ण भुगतान (Paid)' },
    overdue: { en: 'Overdue', hi: 'अतिदेय (Overdue)' }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'किराया प्रबंधन' : 'Rent Management'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'मासिक किराया बिल बनाएं, बकाये ट्रैक करें और नकद व ऑनलाइन भुगतान दर्ज करें।'
              : 'Generate monthly rent bills, track dues, and record manual payments.'}
          </p>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsGenModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{isHindi ? '+ मासिक इनवॉइस बनाएं' : '+ Generate Monthly Invoices'}</span>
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
          title={isHindi ? 'कुल अपेक्षित किराया' : 'Total Expected Rent'}
          value={formatCurrency(totalBilled)}
          icon={CreditCard}
          color="blue"
          subtitle={isHindi ? `${selectedMonth} के लिए` : `For ${selectedMonth}`}
        />
        <StatCard
          title={isHindi ? 'कुल वसूला गया' : 'Total Collected'}
          value={formatCurrency(totalCollected)}
          icon={CheckCircle2}
          color="emerald"
          subtitle={
            isHindi
              ? `${totalBilled ? Math.round((totalCollected / totalBilled) * 100) : 0}% प्राप्त हुआ`
              : `${totalBilled ? Math.round((totalCollected / totalBilled) * 100) : 0}% collected`
          }
        />
        <StatCard
          title={isHindi ? 'बकाया शेष राशि' : 'Remaining Outstanding'}
          value={formatCurrency(totalPending)}
          icon={Clock}
          color="amber"
          subtitle={isHindi ? 'वसूली हेतु लंबित' : 'Pending collection'}
        />
      </div>

      {/* Filter and Month Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 w-full md:w-auto">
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

          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={isHindi ? 'किराएदार या कमरा खोजें...' : 'Search tenant or room...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto">
          {['all', 'unpaid', 'partially_paid', 'paid', 'overdue'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isHindi ? filterLabels[st]?.hi || st : filterLabels[st]?.en || st}
            </button>
          ))}
        </div>
      </div>

      {/* Rent Bills Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'बिल लोड हो रहे हैं...' : 'Loading bills...'}
          </div>
        ) : filteredBills.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi
                ? `${selectedMonth} के लिए कोई किराया बिल नहीं मिला`
                : `No rent bills for ${selectedMonth}`}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'सक्रिय किराएदारों के बिल बनाने के लिए मासिक इनवॉइस बनाएं पर क्लिक करें।'
                : 'Click Generate Monthly Invoices to create bills for active tenants.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'किराएदार / कमरा' : 'Tenant / Room'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'मूल किराया' : 'Base Rent'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'पिछला बकाया' : 'Previous Balance'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कुल देय राशि' : 'Total Due'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्राप्त राशि' : 'Amount Paid'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'शेष बाकी' : 'Remaining'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBills.map((bill) => {
                  const statusMap: Record<string, { labelEn: string; labelHi: string; variant: 'success' | 'warning' | 'danger' | 'neutral' }> = {
                    paid: { labelEn: 'Paid', labelHi: 'भुगतान हुआ (Paid)', variant: 'success' },
                    partially_paid: { labelEn: 'Partially Paid', labelHi: 'आंशिक (Partial)', variant: 'warning' },
                    overdue: { labelEn: 'Overdue', labelHi: 'अतिदेय (Overdue)', variant: 'danger' },
                    unpaid: { labelEn: 'Unpaid', labelHi: 'बाकी (Unpaid)', variant: 'neutral' }
                  };
                  const currentStatus = statusMap[bill.status] || {
                    labelEn: bill.status,
                    labelHi: bill.status,
                    variant: 'neutral'
                  };

                  return (
                    <tr key={bill._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-navy-800">{bill.tenantId?.fullName}</div>
                        <div className="text-[10px] text-blue-600 font-semibold">
                          {isHindi ? 'कमरा' : 'Room'} {bill.roomId?.roomNumber}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {formatCurrency(bill.baseRent)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {formatCurrency(bill.previousBalance)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {formatCurrency(bill.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-600">
                        {formatCurrency(bill.amountPaid)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-rose-600">
                        {formatCurrency(bill.remainingBalance)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={currentStatus.variant} size="sm">
                          {isHindi ? currentStatus.labelHi : currentStatus.labelEn}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {bill.remainingBalance > 0 && (
                          <button
                            onClick={() => {
                              setSelectedBill(bill);
                              setPayAmount(String(bill.remainingBalance));
                              setIsPayModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                          >
                            {isHindi ? 'नकद दर्ज करें' : 'Record Payment'}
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

      {/* Generate Bills Modal */}
      {isGenModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'मासिक किराया इनवॉइस बनाएं' : 'Generate Invoices'}
              </h2>
              <button
                onClick={() => setIsGenModalOpen(false)}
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

            <form onSubmit={handleGenerateBills} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'संपत्ति (Property)' : 'Property'}
                </label>
                <select
                  required
                  value={genPropertyId}
                  onChange={(e) => setGenPropertyId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {properties.map((p) => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'बिलिंग माह' : 'Billing Month'}
                </label>
                <input
                  type="month"
                  required
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'भुगतान की अंतिम तिथि (Due Date)' : 'Due Date'}
                </label>
                <input
                  type="date"
                  value={genDueDate}
                  onChange={(e) => setGenDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsGenModalOpen(false)}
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
                    ? (isHindi ? 'बिल बन रहे हैं...' : 'Generating...')
                    : (isHindi ? 'अभी बनाएं' : 'Generate Now')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {isPayModalOpen && selectedBill && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'नकद / ऑफलाइन भुगतान दर्ज करें' : 'Record Offline Payment'}
              </h2>
              <button
                onClick={() => setIsPayModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-blue-50 text-blue-900 text-xs">
              <p>
                <strong>{isHindi ? 'किराएदार:' : 'Tenant:'}</strong> {selectedBill.tenantId?.fullName}
              </p>
              <p>
                <strong>{isHindi ? 'कमरा:' : 'Room:'}</strong> {isHindi ? 'कमरा' : 'Room'} {selectedBill.roomId?.roomNumber}
              </p>
              <p>
                <strong>{isHindi ? 'बकाया राशि:' : 'Balance Due:'}</strong> {formatCurrency(selectedBill.remainingBalance)}
              </p>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'प्राप्त राशि (₹) *' : 'Amount Received (₹) *'}
                </label>
                <input
                  type="number"
                  required
                  max={selectedBill.remainingBalance}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'भुगतान विवरण / टिप्पणी' : 'Payment Notes / Remarks'}
                </label>
                <input
                  type="text"
                  placeholder={isHindi ? 'उदा. किराएदार से नकद प्राप्त हुआ' : 'e.g. Received in cash from tenant'}
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsPayModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-all disabled:opacity-50"
                >
                  {submitting
                    ? (isHindi ? 'दर्ज हो रहा है...' : 'Recording...')
                    : (isHindi ? 'नकद प्राप्ति की पुष्टि करें' : 'Confirm Cash Received')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
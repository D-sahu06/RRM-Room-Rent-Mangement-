'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency, formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  CreditCard,
  Search,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';

export default function AdminRentPage() {
  const { isHindi } = useLanguage();
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const today = new Date();
  const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);

  useEffect(() => {
    const fetchRent = async () => {
      try {
        setLoading(true);
        const res = await api.get('/rent', { params: { billingMonth: selectedMonth } });
        if (res.data?.success) {
          setBills(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load global rent bills:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRent();
  }, [selectedMonth]);

  const filtered = bills.filter((b) => {
    const q = search.toLowerCase();
    return (
      b.tenantId?.fullName?.toLowerCase().includes(q) ||
      b.roomId?.roomNumber?.toLowerCase().includes(q) ||
      b.propertyId?.name?.toLowerCase().includes(q)
    );
  });

  const totalBilled = bills.reduce((acc, b) => acc + (b.totalAmount || 0), 0);
  const totalCollected = bills.reduce((acc, b) => acc + (b.amountPaid || 0), 0);
  const totalOutstanding = bills.reduce((acc, b) => acc + (b.remainingBalance || 0), 0);

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid':
        return isHindi ? 'भुगतान हो गया' : 'paid';
      case 'partially_paid':
        return isHindi ? 'आंशिक भुगतान' : 'partially paid';
      case 'overdue':
        return isHindi ? 'अतिदेय' : 'overdue';
      default:
        return isHindi ? 'बाकी' : 'unpaid';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'वैश्विक किराया विवरण' : 'Global Rent Roll'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'सभी संपत्तियों में सिस्टम-व्यापी किराया रोल, संग्रह प्रदर्शन और अतिदेय शेष राशि।'
              : 'System-wide rent roll, collection performance, and overdue balances across all properties.'}
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल अपेक्षित किराया' : 'Total Expected Rent'}
          value={formatCurrency(totalBilled)}
          icon={CreditCard}
          color="blue"
          subtitle={isHindi ? `${selectedMonth} माह के लिए` : `For ${selectedMonth}`}
        />
        <StatCard
          title={isHindi ? 'कुल प्राप्त राशि' : 'Total Collected'}
          value={formatCurrency(totalCollected)}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'किरायेदारों द्वारा भुगतान' : 'Paid by tenants'}
        />
        <StatCard
          title={isHindi ? 'बकाया राशि' : 'Outstanding Balances'}
          value={formatCurrency(totalOutstanding)}
          icon={Clock}
          color="amber"
          subtitle={isHindi ? 'संग्रह लंबित' : 'Pending collection'}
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
            placeholder={
              isHindi
                ? 'किरायेदार, कमरा या संपत्ति द्वारा खोजें...'
                : 'Search tenant, room, or property...'
            }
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
            {isHindi ? 'किराया रिकॉर्ड लोड हो रहा है...' : 'Loading rent records...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi
                ? `${selectedMonth} के लिए कोई किराया विवरण नहीं मिला`
                : `No rent statements found for ${selectedMonth}`}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'निवासी किरायेदार' : 'Resident Tenant'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'संपत्ति और कमरा' : 'Property & Room'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'मूल किराया' : 'Base Rent'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कुल देय' : 'Total Due'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'भुगतान किया' : 'Amount Paid'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'शेष बाकी' : 'Remaining'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-navy-800">{b.tenantId?.fullName}</div>
                      <div className="text-[10px] text-slate-400">{b.tenantId?.mobileNumber}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                        {isHindi
                          ? `कमरा ${b.roomId?.roomNumber || '—'}`
                          : `Room ${b.roomId?.roomNumber || '—'}`}
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">{b.propertyId?.name || '—'}</p>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {formatCurrency(b.baseRent)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      {formatCurrency(b.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-600">
                      {formatCurrency(b.amountPaid)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-rose-600">
                      {formatCurrency(b.remainingBalance)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge
                        variant={
                          b.status === 'paid'
                            ? 'success'
                            : b.status === 'partially_paid'
                            ? 'warning'
                            : b.status === 'overdue'
                            ? 'danger'
                            : 'neutral'
                        }
                        size="sm"
                      >
                        {getStatusLabel(b.status)}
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

'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency, formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  QrCode,
  Search,
  CheckCircle2,
  Clock,
  Building,
  User
} from 'lucide-react';

export default function AdminPaymentsPage() {
  const { isHindi } = useLanguage();
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        const res = await api.get('/payments');
        if (res.data?.success) {
          setPayments(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load global payments:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const filtered = payments.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.transactionReference?.toLowerCase().includes(q) ||
      p.tenantId?.fullName?.toLowerCase().includes(q) ||
      p.propertyId?.name?.toLowerCase().includes(q)
    );
  });

  const verifiedTotal = payments
    .filter((p) => p.status === 'verified')
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const pendingCount = payments.filter(
    (p) => p.status === 'pending_verification' || p.status === 'payment_submitted'
  ).length;

  const getStatusLabel = (status: string) => {
    if (status === 'verified') return isHindi ? 'सत्यापित' : 'verified';
    if (status === 'rejected') return isHindi ? 'अस्वीकृत' : 'rejected';
    return isHindi ? 'सत्यापन लंबित' : 'pending verification';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'वैश्विक भुगतान खाता' : 'Global Payments Ledger'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'प्लेटफ़ॉर्म पर सभी वित्तीय लेनदेन, यूपीआई यूटीआर नंबर और भुगतान सत्यापन का ऑडिट करें।'
              : 'Audit all financial transactions, UPI UTR numbers, and payment verifications across the platform.'}
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल सत्यापित राशि' : 'Total Verified Volume'}
          value={formatCurrency(verifiedTotal)}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'कुल स्वीकृत धनराशि' : 'All-time approved funds'}
        />
        <StatCard
          title={isHindi ? 'कुल लेनदेन' : 'Total Transactions'}
          value={payments.length}
          icon={QrCode}
          color="blue"
          subtitle={isHindi ? 'खाता प्रविष्टियां' : 'Ledger entries'}
        />
        <StatCard
          title={isHindi ? 'लंबित सत्यापन' : 'Pending Verifications'}
          value={pendingCount}
          icon={Clock}
          color="amber"
          subtitle={isHindi ? 'मालिक की मंज़ूरी की प्रतीक्षा में' : 'Awaiting landlord approval'}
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
                ? 'यूटीआर नंबर, किरायेदार, संपत्ति द्वारा खोजें...'
                : 'Search by UTR reference, tenant, property...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'खाता लोड हो रहा है...' : 'Loading ledger...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <QrCode className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई भुगतान लेनदेन नहीं मिला' : 'No payment transactions found'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'तारीख' : 'Date'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'निवासी' : 'Resident'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'संपत्ति और कमरा' : 'Property & Room'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'यूटीआर नंबर' : 'UTR Number'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्रकार' : 'Type'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'राशि' : 'Amount'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-navy-800">{p.tenantId?.fullName}</div>
                      <div className="text-[10px] text-slate-400">{p.tenantId?.mobileNumber}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">{p.propertyId?.name || '—'}</p>
                      <p className="text-[10px] text-blue-600">
                        {isHindi
                          ? `कमरा ${p.roomId?.roomNumber || '—'}`
                          : `Room ${p.roomId?.roomNumber || '—'}`}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                      {p.transactionReference || (isHindi ? 'नकद' : 'Cash')}
                    </td>
                    <td className="py-3.5 px-4 capitalize text-slate-600">
                      {p.billType === 'rent'
                        ? (isHindi ? 'किराया' : 'Rent')
                        : p.billType === 'electricity'
                        ? (isHindi ? 'बिजली' : 'Electricity')
                        : p.billType}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge
                        variant={
                          p.status === 'verified'
                            ? 'success'
                            : p.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {getStatusLabel(p.status)}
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

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../../../lib/api';
import { formatCurrency, formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  CreditCard,
  QrCode,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  ArrowRight,
  Receipt
} from 'lucide-react';

export default function TenantRentPage() {
  const { isHindi } = useLanguage();
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBills = async () => {
      try {
        setLoading(true);
        const res = await api.get('/rent');
        if (res.data?.success) {
          setBills(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load rent bills:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBills();
  }, []);

  const totalOutstanding = bills.reduce((acc, b) => acc + (b.remainingBalance || 0), 0);
  const totalPaid = bills.reduce((acc, b) => acc + (b.amountPaid || 0), 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <Badge variant="success" size="sm">
            {isHindi ? 'भुगतान हो गया (Paid)' : 'Paid'}
          </Badge>
        );
      case 'partially_paid':
        return (
          <Badge variant="warning" size="sm">
            {isHindi ? 'आंशिक भुगतान' : 'Partially Paid'}
          </Badge>
        );
      case 'overdue':
        return (
          <Badge variant="danger" size="sm">
            {isHindi ? 'अतिदेय (Overdue)' : 'Overdue'}
          </Badge>
        );
      default:
        return (
          <Badge variant="neutral" size="sm">
            {isHindi ? 'बाकी (Unpaid)' : 'Unpaid'}
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'मेरा किराया और बिल (My Rent & Invoices)' : 'My Rent & Invoices'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'मासिक किराया विवरण, भुगतान इतिहास और शेष देय राशि की समीक्षा करें।'
              : 'Review monthly rental statements, payment history, and pending balances.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/tenant/receipts"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <Receipt className="w-4 h-4" />
            <span>{isHindi ? 'रसीदें देखें' : 'View Receipts'}</span>
          </Link>
          {totalOutstanding > 0 && (
            <Link
              href="/tenant/pay"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
            >
              <QrCode className="w-4 h-4" />
              <span>{isHindi ? 'ऑनलाइन किराया भरें' : 'Pay Due Balance Online'}</span>
            </Link>
          )}
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          title={isHindi ? 'बकाया राशि' : 'Outstanding Balance'}
          value={formatCurrency(totalOutstanding)}
          icon={Clock}
          color={totalOutstanding > 0 ? 'amber' : 'emerald'}
          subtitle={
            totalOutstanding > 0
              ? isHindi
                ? 'अभी देय है'
                : 'Payable now'
              : isHindi
              ? 'सभी किराया बकाया चुकता है'
              : 'All rent dues cleared'
          }
        />
        <StatCard
          title={isHindi ? 'कुल भुगतान किया गया किराया' : 'Total Rent Paid'}
          value={formatCurrency(totalPaid)}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'कुल संचित भुगतान' : 'Cumulative paid amount'}
        />
      </div>

      {/* Rent Bills Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'किराया विवरण लोड हो रहा है...' : 'Loading rent roll...'}
          </div>
        ) : bills.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई किराया विवरण नहीं मिला' : 'No rent statements found'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'मकान मालिक द्वारा जारी किए गए बिल यहां दिखाई देंगे।'
                : 'Monthly invoices generated by your landlord will appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'बिलिंग माह' : 'Billing Month'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'अंतिम तिथि' : 'Due Date'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'मूल किराया' : 'Base Rent'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'पिछला बकाया' : 'Previous Balance'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कुल देय राशि' : 'Total Amount'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'भुगतान किया' : 'Paid'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'शेष देय' : 'Remaining Due'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्य' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bills.map((bill) => {
                  const baseRent = bill.rentAmount ?? bill.baseRent ?? 0;
                  const totalAmount = bill.totalPayable ?? bill.totalAmount ?? baseRent;
                  const prevBalance = bill.previousBalance ?? 0;
                  const paid = bill.amountPaid ?? 0;
                  const remaining = bill.remainingBalance ?? 0;

                  return (
                    <tr key={bill._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {isHindi ? 'माह' : 'Month'} {bill.billingMonth}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {bill.dueDate ? formatDate(bill.dueDate) : '—'}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {formatCurrency(baseRent)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {formatCurrency(prevBalance)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {formatCurrency(totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-600">
                        {formatCurrency(paid)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-rose-600">
                        {formatCurrency(remaining)}
                      </td>
                      <td className="py-3.5 px-4">
                        {getStatusBadge(bill.status)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {remaining > 0 ? (
                          <Link
                            href="/tenant/pay"
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-xs"
                          >
                            <span>{isHindi ? 'भुगतान करें' : 'Pay'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        ) : (
                          <Link
                            href="/tenant/receipts"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                          >
                            <Receipt className="w-3 h-3" />
                            <span>{isHindi ? 'रसीद' : 'Receipt'}</span>
                          </Link>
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
    </div>
  );
}

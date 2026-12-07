'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../../../lib/api';
import { formatCurrency, formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Zap,
  Gauge,
  Clock,
  CheckCircle2,
  ArrowRight,
  QrCode
} from 'lucide-react';

export default function TenantElectricityPage() {
  const { isHindi } = useLanguage();
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBills = async () => {
      try {
        setLoading(true);
        const res = await api.get('/electricity');
        if (res.data?.success) {
          setBills(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load electricity bills:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBills();
  }, []);

  const totalUnits = bills.reduce((acc, b) => acc + (b.unitsConsumed || 0), 0);
  const unpaidTotal = bills
    .filter((b) => b.status === 'unpaid')
    .reduce((acc, b) => acc + (b.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'बिजली और सबमीटर बिल' : 'Electricity & Submeter Bills'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'मासिक मीटर रीडिंग, खपत बिजली यूनिट और ऊर्जा बिलों को ट्रैक करें।'
              : 'Track monthly meter readings, power units consumed, and energy bills.'}
          </p>
        </div>
        {unpaidTotal > 0 && (
          <Link
            href="/tenant/pay"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
          >
            <QrCode className="w-4 h-4" />
            <span>{isHindi ? 'बिजली बिल भरें' : 'Pay Power Bill'}</span>
          </Link>
        )}
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          title={isHindi ? 'कुल खपत यूनिट्स' : 'Total Units Consumed'}
          value={`${totalUnits} kWh`}
          icon={Gauge}
          color="blue"
          subtitle={isHindi ? 'कुल सबमीटर बिजली उपयोग' : 'Cumulative submeter usage'}
        />
        <StatCard
          title={isHindi ? 'बकाया बिजली राशि' : 'Unpaid Power Dues'}
          value={formatCurrency(unpaidTotal)}
          icon={Zap}
          color={unpaidTotal > 0 ? 'amber' : 'emerald'}
          subtitle={
            unpaidTotal > 0
              ? isHindi ? 'भुगतान हेतु शेष' : 'Due for settlement'
              : isHindi ? 'सभी बिजली बिल चुकता हैं' : 'All electricity bills cleared'
          }
        />
      </div>

      {/* Electricity Bills Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'बिजली बिल लोड हो रहे हैं...' : 'Loading power bills...'}
          </div>
        ) : bills.length === 0 ? (
          <div className="py-16 text-center">
            <Zap className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई बिजली बिल नहीं मिला' : 'No electricity bills found'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'मकान मालिक द्वारा दर्ज की गई सबमीटर रीडिंग यहाँ दिखाई देगी।'
                : 'Submeter readings logged by your landlord will appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'बिलिंग माह' : 'Billing Month'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'पिछली रीडिंग' : 'Previous Reading'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'वर्तमान रीडिंग' : 'Current Reading'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'खपत यूनिट्स' : 'Units Used'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'दर / यूनिट' : 'Rate / Unit'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कुल राशि' : 'Total Amount'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्रवाई' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bills.map((b) => {
                  const isPaid = b.status === 'paid';
                  return (
                    <tr key={b._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {isHindi ? 'माह' : 'Month'} {b.billingMonth}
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
                          {isPaid ? (isHindi ? 'चुकाया गया (Paid)' : 'paid') : (isHindi ? 'बाकी (Unpaid)' : 'unpaid')}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {!isPaid && (
                          <Link
                            href="/tenant/pay"
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                          >
                            <span>{isHindi ? 'भुगतान करें' : 'Pay'}</span>
                            <ArrowRight className="w-3 h-3" />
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
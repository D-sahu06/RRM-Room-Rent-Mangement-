'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency, formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Receipt,
  Download,
  Printer,
  X,
  FileCheck,
  Building,
  CheckCircle2,
  Search
} from 'lucide-react';

export default function TenantReceiptsPage() {
  const { isHindi } = useLanguage();
  const [receipts, setReceipts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);

  useEffect(() => {
    const fetchReceipts = async () => {
      try {
        setLoading(true);
        const res = await api.get('/receipts');
        if (res.data?.success) {
          setReceipts(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load receipts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReceipts();
  }, []);

  const filtered = receipts.filter((r) => {
    const query = search.toLowerCase();
    return (
      r.receiptNumber?.toLowerCase().includes(query) ||
      r.paymentDetails?.transactionReference?.toLowerCase().includes(query) ||
      r.paymentDetails?.billType?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'भुगतान रसीदें' : 'Payment Receipts'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'मकान मालिक द्वारा सत्यापित भुगतान रसीदें और वाउचर।'
              : 'Official landlord payment receipts and settlement vouchers for your records.'}
          </p>
        </div>
      </div>

      {/* Receipts Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'रसीदें लोड हो रही हैं...' : 'Loading receipts...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Receipt className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'अभी कोई भुगतान रसीद नहीं है' : 'No payment receipts yet'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'जैसे ही मकान मालिक भुगतान स्वीकृत करते हैं, आधिकारिक रसीद यहाँ स्वतः बन जाएगी।'
                : 'Once your landlord approves a payment, an official receipt is automatically generated here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'रसीद संख्या' : 'Receipt No.'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'जारी दिनांक' : 'Date Issued'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'भुगतान प्रकार' : 'Payment Type'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'UTR / संदर्भ' : 'UTR / Reference'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'भुगतान राशि' : 'Amount Paid'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'रसीद वाउचर' : 'Receipt Voucher'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => {
                  const billTypeTranslated =
                    r.paymentDetails?.billType === 'rent'
                      ? (isHindi ? 'किराया' : 'Rent')
                      : r.paymentDetails?.billType === 'electricity'
                      ? (isHindi ? 'बिजली' : 'Electricity')
                      : r.paymentDetails?.billType;

                  return (
                    <tr key={r._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-navy-800">
                        {r.receiptNumber}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {formatDate(r.paymentDetails?.paymentDate || r.generatedAt)}
                      </td>
                      <td className="py-3.5 px-4 capitalize font-semibold text-slate-700">
                        {billTypeTranslated}{' '}
                        {r.paymentDetails?.billingMonth && `(${r.paymentDetails.billingMonth})`}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">
                        {r.paymentDetails?.transactionReference || (isHindi ? 'नकद / प्रत्यक्ष' : 'Cash/Manual')}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-600">
                        {formatCurrency(r.paymentDetails?.amount)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedReceipt(r)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                          <FileCheck className="w-3.5 h-3.5" />
                          <span>{isHindi ? 'वाउचर देखें' : 'View Voucher'}</span>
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

      {/* Printable Receipt Voucher Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 max-h-[95vh] overflow-y-auto print:shadow-none print:border-none">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                <div>
                  <h2 className="text-lg font-bold text-navy-800">
                    {isHindi ? 'किराया भुगतान रसीद' : 'RENT PAYMENT RECEIPT'}
                  </h2>
                  <p className="text-[11px] text-slate-400 font-mono">#{selectedReceipt.receiptNumber}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 print:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Property and Landlord Header */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs space-y-1">
              <p className="font-bold text-navy-800 text-sm">
                {selectedReceipt.propertyDetails?.name || (isHindi ? 'संपत्ति' : 'Property')}
              </p>
              <p className="text-slate-500">{selectedReceipt.propertyDetails?.address}</p>
              <p className="text-slate-500">
                {isHindi ? 'मकान मालिक:' : 'Landlord:'} {selectedReceipt.propertyDetails?.ownerName} ({selectedReceipt.propertyDetails?.ownerContact})
              </p>
            </div>

            {/* Tenant and Room Details */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-400 font-semibold uppercase text-[10px]">
                  {isHindi ? 'प्राप्तकर्ता से' : 'Received From'}
                </p>
                <p className="font-bold text-navy-800 mt-0.5">{selectedReceipt.tenantDetails?.name}</p>
                <p className="text-slate-500 font-mono">{selectedReceipt.tenantDetails?.phone}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold uppercase text-[10px]">
                  {isHindi ? 'आवंटित कमरा' : 'Allotted Room'}
                </p>
                <p className="font-bold text-blue-600 mt-0.5">
                  {isHindi ? 'कमरा' : 'Room'} {selectedReceipt.tenantDetails?.roomNumber}
                </p>
                <p className="text-slate-500">
                  {isHindi ? 'दिनांक:' : 'Date:'}{' '}
                  {formatDate(selectedReceipt.paymentDetails?.paymentDate || selectedReceipt.generatedAt)}
                </p>
              </div>
            </div>

            {/* Payment Details Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <div className="bg-slate-100 p-2.5 font-bold text-slate-700 flex justify-between">
                <span>{isHindi ? 'विवरण' : 'Description'}</span>
                <span>{isHindi ? 'राशि' : 'Amount'}</span>
              </div>
              <div className="p-3 divide-y divide-slate-100 space-y-2">
                <div className="flex justify-between items-center pt-1">
                  <div>
                    <span className="font-semibold text-navy-800 capitalize">
                      {selectedReceipt.paymentDetails?.billType === 'rent'
                        ? (isHindi ? 'कमरा किराया भुगतान' : 'Rent Payment')
                        : selectedReceipt.paymentDetails?.billType === 'electricity'
                        ? (isHindi ? 'बिजली बिल भुगतान' : 'Electricity Payment')
                        : `${selectedReceipt.paymentDetails?.billType} Payment`}
                    </span>
                    {selectedReceipt.paymentDetails?.billingMonth && (
                      <span className="text-slate-400 text-[10px] ml-1.5">
                        ({selectedReceipt.paymentDetails.billingMonth})
                      </span>
                    )}
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                      UTR: {selectedReceipt.paymentDetails?.transactionReference || (isHindi ? 'प्रत्यक्ष निपटान' : 'Direct settlement')}
                    </p>
                  </div>
                  <span className="font-bold text-navy-800 text-sm">
                    {formatCurrency(selectedReceipt.paymentDetails?.amount)}
                  </span>
                </div>
              </div>
              <div className="bg-emerald-50/60 p-3 border-t border-emerald-100 flex justify-between items-center text-xs">
                <span className="font-bold text-emerald-900">
                  {isHindi ? 'कुल भुगतान एवं सत्यापित' : 'Total Paid & Verified'}
                </span>
                <span className="font-bold text-emerald-900 text-base">
                  {formatCurrency(selectedReceipt.paymentDetails?.amount)}
                </span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 print:hidden">
              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                {isHindi ? 'बंद करें' : 'Close'}
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>{isHindi ? 'रसीद प्रिंट करें' : 'Print Receipt'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
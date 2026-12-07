'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  FileText,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  FileCheck
} from 'lucide-react';

export default function AdminDocumentsPage() {
  const { isHindi } = useLanguage();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        setLoading(true);
        const res = await api.get('/documents');
        if (res.data?.success) {
          setDocuments(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load global documents:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDocs();
  }, []);

  const filtered = documents.filter((d) => {
    const q = search.toLowerCase();
    return (
      d.title?.toLowerCase().includes(q) ||
      d.tenantId?.fullName?.toLowerCase().includes(q) ||
      d.documentType?.toLowerCase().includes(q)
    );
  });

  const verified = documents.filter((d) => d.status === 'verified').length;
  const pending = documents.filter((d) => d.status === 'pending' || d.status === 'under_review').length;

  const getStatusLabel = (status: string) => {
    if (status === 'verified') return isHindi ? 'सत्यापित' : 'verified';
    if (status === 'rejected') return isHindi ? 'अस्वीकृत' : 'rejected';
    return isHindi ? 'लंबित' : 'pending';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'केंद्रीय दस्तावेज़ भंडार' : 'Central Document Repository'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'सभी संपत्तियों में अपलोड किए गए पहचान रिकॉर्ड, लीज अनुबंध और केवाईसी दस्तावेजों का ऑडिट।'
              : 'Audit identity records, lease agreements, and KYC documents uploaded across all properties.'}
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल प्लेटफ़ॉर्म दस्तावेज़' : 'Total Platform Documents'}
          value={documents.length}
          icon={FileText}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'सत्यापित पहचान रिकॉर्ड' : 'Verified ID Records'}
          value={verified}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'स्वीकृत केवाईसी' : 'Approved KYC'}
        />
        <StatCard
          title={isHindi ? 'समीक्षा लंबित' : 'Pending Review'}
          value={pending}
          icon={Clock}
          color="amber"
          subtitle={isHindi ? 'मालिक सत्यापन की प्रतीक्षा' : 'Awaiting landlord check'}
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
                ? 'शीर्षक, किरायेदार, प्रकार द्वारा खोजें...'
                : 'Search documents by title, tenant, type...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'दस्तावेज़ लोड हो रहे हैं...' : 'Loading documents...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई दस्तावेज़ नहीं मिला' : 'No documents found'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'दस्तावेज़ शीर्षक' : 'Document Title'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्रकार' : 'Type'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'निवासी किरायेदार' : 'Resident Tenant'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'दस्तावेज़ सं.' : 'Document No.'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'अपलोड तिथि' : 'Uploaded Date'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'सत्यापन स्थिति' : 'Verification Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-navy-800">
                      {doc.title}
                    </td>
                    <td className="py-3.5 px-4 capitalize font-semibold text-slate-600">
                      {doc.documentType.replace('_', ' ')}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{doc.tenantId?.fullName}</div>
                      <div className="text-[10px] text-slate-400">{doc.tenantId?.mobileNumber}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {doc.documentNumber || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(doc.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge
                        variant={
                          doc.status === 'verified'
                            ? 'success'
                            : doc.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {getStatusLabel(doc.status)}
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

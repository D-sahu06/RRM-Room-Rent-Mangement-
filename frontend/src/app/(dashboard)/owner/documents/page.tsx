'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate, getFileUrl } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Upload,
  Check,
  X,
  AlertCircle,
  Eye,
  FileCheck,
  ExternalLink
} from 'lucide-react';

export default function OwnerDocumentsPage() {
  const { isHindi } = useLanguage();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [toastMsg, setToastMsg] = useState('');
  const [previewModalDoc, setPreviewModalDoc] = useState<any | null>(null);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/documents');
      if (res.data?.success) {
        setDocuments(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleVerify = async (id: string, status: 'verified' | 'rejected') => {
    try {
      const res = await api.patch(`/documents/${id}/verify`, { status });
      if (res.data?.success) {
        setToastMsg(
          status === 'verified'
            ? (isHindi ? 'दस्तावेज़ को सत्यापित चिह्नित किया गया' : 'Document marked as verified')
            : (isHindi ? 'दस्तावेज़ को अस्वीकृत किया गया' : 'Document marked as rejected')
        );
        fetchDocuments();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || (isHindi ? 'सत्यापन विफल रहा' : 'Verification update failed'));
    }
  };

  const filteredDocs = documents.filter((doc) => {
    const query = search.toLowerCase();
    const matchesSearch =
      doc.title?.toLowerCase().includes(query) ||
      doc.tenantId?.fullName?.toLowerCase().includes(query) ||
      doc.documentType?.toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingCount = documents.filter((d) => d.status === 'pending' || d.status === 'under_review').length;
  const verifiedCount = documents.filter((d) => d.status === 'verified').length;

  const docFilterTabs: Record<string, { en: string; hi: string }> = {
    all: { en: 'All', hi: 'सभी' },
    pending: { en: 'Pending', hi: 'समीक्षाधीन' },
    verified: { en: 'Verified', hi: 'सत्यापित' },
    rejected: { en: 'Rejected', hi: 'अस्वीकृत' }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'किराएदार दस्तावेज़ और केवाईसी' : 'Tenant Documents & KYC'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'पहचान प्रमाण, किराया अनुबंध और पुलिस सत्यापन दस्तावेजों की समीक्षा एवं सत्यापन करें।'
              : 'Review and verify government ID proofs, tenancy agreements, and police verification records.'}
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
          title={isHindi ? 'कुल दस्तावेज़' : 'Total Documents'}
          value={documents.length}
          icon={FileText}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'सत्यापित पहचान रिकॉर्ड' : 'Verified ID Records'}
          value={verifiedCount}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'स्वीकृत केवाईसी' : 'Approved KYC'}
        />
        <StatCard
          title={isHindi ? 'समीक्षा बाकी' : 'Pending Review'}
          value={pendingCount}
          icon={Clock}
          color="amber"
          subtitle={isHindi ? 'मकान मालिक की जांच का इंतजार' : 'Awaiting landlord check'}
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
                ? 'शीर्षक, प्रकार या किराएदार नाम से खोजें...'
                : 'Search by title, document type, tenant name...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto">
          {['all', 'pending', 'verified', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isHindi ? docFilterTabs[st]?.hi || st : docFilterTabs[st]?.en || st}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'दस्तावेज़ लोड हो रहे हैं...' : 'Loading documents...'}
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई दस्तावेज़ नहीं मिला' : 'No documents found'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'किराएदार द्वारा अपलोड की गई पहचान फाइलें यहाँ दिखाई देंगी।'
                : 'Tenant uploaded identity files and agreements will appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'दस्तावेज़ शीर्षक' : 'Document Title'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्रकार' : 'Type'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'किराएदार' : 'Tenant'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'अपलोड दिनांक' : 'Uploaded Date'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocs.map((doc) => {
                  const docUrl = getFileUrl(doc.filePath);
                  const isImage =
                    doc.mimeType?.startsWith('image/') ||
                    /\.(jpg|jpeg|png|webp|svg)$/i.test(doc.filePath || '');

                  const statusMap: Record<string, { en: string; hi: string; variant: 'success' | 'danger' | 'warning' }> = {
                    verified: { en: 'Verified', hi: 'सत्यापित (Verified)', variant: 'success' },
                    rejected: { en: 'Rejected', hi: 'अस्वीकृत (Rejected)', variant: 'danger' },
                    pending: { en: 'Pending', hi: 'लंबित (Pending)', variant: 'warning' },
                    under_review: { en: 'Under Review', hi: 'समीक्षाधीन', variant: 'warning' }
                  };
                  const currentSt = statusMap[doc.status] || {
                    en: doc.status,
                    hi: doc.status,
                    variant: 'warning'
                  };

                  return (
                    <tr key={doc._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0 overflow-hidden border border-slate-200">
                            {isImage && docUrl ? (
                              <img src={docUrl} alt={doc.title} className="w-full h-full object-cover" />
                            ) : (
                              <FileText className="w-4 h-4 text-blue-600" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-navy-800">{doc.title}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {doc.documentNumber || doc.fileName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 capitalize font-semibold text-slate-600">
                        {doc.documentType.replace('_', ' ')}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{doc.tenantId?.fullName}</div>
                        <div className="text-[10px] text-slate-400">{doc.tenantId?.mobileNumber}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {formatDate(doc.createdAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={currentSt.variant} size="sm">
                          {isHindi ? currentSt.hi : currentSt.en}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <button
                            type="button"
                            onClick={() => setPreviewModalDoc(doc)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title={isHindi ? 'दस्तावेज़ देखें' : 'View Document / Image'}
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {doc.status !== 'verified' && (
                            <button
                              onClick={() => handleVerify(doc._id, 'verified')}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                            >
                              {isHindi ? 'सत्यापित करें' : 'Verify'}
                            </button>
                          )}
                          {doc.status !== 'rejected' && (
                            <button
                              onClick={() => handleVerify(doc._id, 'rejected')}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                            >
                              {isHindi ? 'अस्वीकार करें' : 'Reject'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Preview Document Lightbox Modal for Owner */}
      {previewModalDoc && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-navy-800">{previewModalDoc.title}</h3>
                <p className="text-xs text-slate-400 capitalize">
                  {previewModalDoc.documentType.replace('_', ' ')} • {isHindi ? 'किराएदार:' : 'Tenant:'}{' '}
                  {previewModalDoc.tenantId?.fullName} ({previewModalDoc.tenantId?.mobileNumber})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={getFileUrl(previewModalDoc.filePath)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isHindi ? 'पूरा खोलें' : 'Open Full'}</span>
                </a>
                <button
                  onClick={() => setPreviewModalDoc(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto flex items-center justify-center bg-slate-50 rounded-2xl p-4 min-h-[250px]">
              {previewModalDoc.mimeType?.startsWith('image/') ||
              /\.(jpg|jpeg|png|webp|svg)$/i.test(previewModalDoc.filePath || '') ? (
                <img
                  src={getFileUrl(previewModalDoc.filePath)}
                  alt={previewModalDoc.title}
                  className="max-h-[60vh] w-auto max-w-full rounded-xl shadow-xs object-contain"
                />
              ) : (
                <iframe
                  src={getFileUrl(previewModalDoc.filePath)}
                  title={previewModalDoc.title}
                  className="w-full h-[60vh] rounded-xl border border-slate-200"
                />
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <div>
                {previewModalDoc.documentNumber && (
                  <span>
                    {isHindi ? 'पहचान संख्या:' : 'ID Number:'}{' '}
                    <strong className="text-slate-700 font-mono">
                      {previewModalDoc.documentNumber}
                    </strong>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {previewModalDoc.status !== 'verified' && (
                  <button
                    onClick={() => {
                      handleVerify(previewModalDoc._id, 'verified');
                      setPreviewModalDoc({ ...previewModalDoc, status: 'verified' });
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                  >
                    {isHindi ? 'दस्तावेज़ सत्यापित करें' : 'Verify Document'}
                  </button>
                )}
                {previewModalDoc.status !== 'rejected' && (
                  <button
                    onClick={() => {
                      handleVerify(previewModalDoc._id, 'rejected');
                      setPreviewModalDoc({ ...previewModalDoc, status: 'rejected' });
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                  >
                    {isHindi ? 'दस्तावेज़ अस्वीकार करें' : 'Reject Document'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
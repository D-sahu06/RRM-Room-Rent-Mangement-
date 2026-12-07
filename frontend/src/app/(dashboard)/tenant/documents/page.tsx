'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate, getFileUrl } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  XCircle,
  X,
  AlertCircle,
  FileCheck,
  Trash2,
  Eye,
  Lock,
  Image as ImageIcon,
  ExternalLink
} from 'lucide-react';

export default function TenantDocumentsPage() {
  const { isHindi } = useLanguage();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Selected file and preview state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewModalDoc, setPreviewModalDoc] = useState<any | null>(null);

  // Form inputs
  const [formData, setFormData] = useState({
    title: '',
    documentType: 'aadhaar',
    documentNumber: ''
  });

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/documents');
      if (res.data?.success) {
        setDocuments(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('File size must be under 10 MB.');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setErrorMsg('');

    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleRemoveSelectedFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    handleRemoveSelectedFile();
    setFormData({ title: '', documentType: 'aadhaar', documentNumber: '' });
    setErrorMsg('');
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedFile) {
      setErrorMsg('Please select an ID image or document file to upload.');
      return;
    }

    try {
      setSubmitting(true);
      const data = new FormData();
      data.append('title', formData.title.trim());
      data.append('documentType', formData.documentType);
      if (formData.documentNumber.trim()) {
        data.append('documentNumber', formData.documentNumber.trim());
      }
      data.append('file', selectedFile);

      const res = await api.post('/documents', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        setToastMsg('Document uploaded successfully for landlord verification!');
        closeModal();
        fetchDocuments();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit document');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDocument = async (doc: any) => {
    if (doc.status === 'verified') {
      alert('This document has been verified by the owner and cannot be deleted.');
      return;
    }

    const confirmed = window.confirm(
      `Delete "${doc.title}"?\n\nIf you submitted the wrong image or incorrect details, you can remove it and upload the correct one.`
    );
    if (!confirmed) return;

    try {
      setDeletingId(doc._id);
      const res = await api.delete(`/documents/${doc._id}`);
      if (res.data?.success) {
        setToastMsg('Document deleted successfully. You can now upload the correct image.');
        fetchDocuments();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete document');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'मेरे पहचान दस्तावेज़ और केवाईसी' : 'My Identity Documents & KYC'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'मकान मालिक के सत्यापन के लिए अपने सरकारी पहचान पत्र, किराया अनुबंध और पुलिस सत्यापन पत्र अपलोड करें।'
              : 'Upload your government IDs, rental agreements, and police verification papers for owner verification.'}
          </p>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
        >
          <Upload className="w-4 h-4" />
          <span>{isHindi ? 'दस्तावेज़ अपलोड करें' : 'Upload Document'}</span>
        </button>
      </div>

      {toastMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Documents Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'दस्तावेज़ लोड हो रहे हैं...' : 'Loading documents...'}
          </div>
        ) : documents.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'अभी तक कोई दस्तावेज़ अपलोड नहीं किया गया' : 'No documents uploaded yet'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'अपना आधार, पैन कार्ड या किरायेदारी अनुबंध जमा करने के लिए दस्तावेज़ अपलोड करें पर क्लिक करें।'
                : 'Click Upload Document to submit your Aadhaar, PAN card, or tenancy contract.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'दस्तावेज़ शीर्षक' : 'Document Title'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्रकार' : 'Type'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'दस्तावेज़ / पहचान संख्या' : 'Document / ID No.'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'जमा करने की तिथि' : 'Submitted Date'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'सत्यापन स्थिति' : 'Verification Status'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => {
                  const isVerified = doc.status === 'verified';
                  const isDeleting = deletingId === doc._id;
                  const docUrl = getFileUrl(doc.filePath);
                  const isImage = doc.mimeType?.startsWith('image/') || /\.(jpg|jpeg|png|webp|svg)$/i.test(doc.filePath || '');

                  const docTypeLabel = (type: string) => {
                    const map: Record<string, { en: string; hi: string }> = {
                      aadhaar: { en: 'Aadhaar Card', hi: 'आधार कार्ड' },
                      pan: { en: 'PAN Card', hi: 'पैन कार्ड' },
                      voter_id: { en: 'Voter ID', hi: 'मतदाता पहचान पत्र' },
                      passport: { en: 'Passport', hi: 'पासपोर्ट' },
                      driving_license: { en: 'Driving License', hi: 'ड्राइविंग लाइसेंस' },
                      agreement: { en: 'Rental Agreement', hi: 'किराया अनुबंध' },
                      other: { en: 'Other', hi: 'अन्य' }
                    };
                    return map[type] ? (isHindi ? map[type].hi : map[type].en) : type.replace('_', ' ');
                  };

                  const statusLabel = (st: string) => {
                    if (st === 'verified') return isHindi ? 'सत्यापित' : 'verified';
                    if (st === 'rejected') return isHindi ? 'अस्वीकृत' : 'rejected';
                    return isHindi ? 'लंबित' : 'pending';
                  };

                  return (
                    <tr key={doc._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0 overflow-hidden border border-slate-200">
                            {isImage && docUrl ? (
                              <img src={docUrl} alt={doc.title} className="w-full h-full object-cover" />
                            ) : (
                              <FileText className="w-4 h-4 text-blue-600" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">{doc.title}</div>
                            <div className="text-[10px] text-slate-400 font-mono truncate max-w-[180px]">
                              {doc.fileName || 'document'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-600">
                        {docTypeLabel(doc.documentType)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700">
                        {doc.documentNumber || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {formatDate(doc.createdAt)}
                      </td>
                      <td className="py-3.5 px-4">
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
                          {statusLabel(doc.status)}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          {/* View Image / Document Button */}
                          <button
                            type="button"
                            onClick={() => setPreviewModalDoc(doc)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title={isHindi ? 'दस्तावेज़ / फ़ोटो देखें' : 'View Document / Image'}
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Delete Button (Automatically disabled if verified by owner) */}
                          {isVerified ? (
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-400 border border-slate-200 text-[11px] font-semibold cursor-not-allowed opacity-60"
                              title={isHindi ? 'मालिक द्वारा सत्यापित - हटाया नहीं जा सकता' : 'Verified by owner — cannot be deleted'}
                            >
                              <Lock className="w-3 h-3 text-slate-400" />
                              <span>{isHindi ? 'सुरक्षित' : 'Locked'}</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDeleteDocument(doc)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200 text-[11px] font-bold transition-all disabled:opacity-50"
                              title={isHindi ? 'गलत छवि / दस्तावेज़ हटाएं' : 'Delete wrong image / document'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{isDeleting ? (isHindi ? 'हटाया जा रहा...' : 'Deleting...') : (isHindi ? 'हटाएं' : 'Delete')}</span>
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

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'सत्यापन दस्तावेज़ जमा करें' : 'Submit Verification Document'}
              </h2>
              <button onClick={closeModal} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleUpload} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'दस्तावेज़ शीर्षक *' : 'Document Title *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isHindi ? 'उदा. मेरा आधार कार्ड' : 'e.g. My Aadhaar Front & Back'}
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'दस्तावेज़ प्रकार *' : 'Document Type *'}
                </label>
                <select
                  value={formData.documentType}
                  onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="aadhaar">{isHindi ? 'आधार कार्ड' : 'Aadhaar Card'}</option>
                  <option value="pan">{isHindi ? 'पैन कार्ड' : 'PAN Card'}</option>
                  <option value="voter_id">{isHindi ? 'मतदाता पहचान पत्र' : 'Voter ID Card'}</option>
                  <option value="passport">{isHindi ? 'पासपोर्ट' : 'Passport'}</option>
                  <option value="driving_license">{isHindi ? 'ड्राइविंग लाइसेंस' : 'Driving License'}</option>
                  <option value="agreement">{isHindi ? 'किराया अनुबंध की प्रति' : 'Rental Agreement Copy'}</option>
                  <option value="other">{isHindi ? 'अन्य दस्तावेज़' : 'Other Document'}</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'दस्तावेज़ / पहचान संख्या (वैकल्पिक)' : 'Document / ID Number (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder={isHindi ? 'उदा. XXXX-XXXX-1234' : 'e.g. XXXX-XXXX-1234'}
                  value={formData.documentNumber}
                  onChange={(e) => setFormData({ ...formData, documentNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Upload Image Option */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'दस्तावेज़ छवि / पीडीएफ अपलोड करें *' : 'Upload Document Image / PDF *'}
                </label>
                {!selectedFile ? (
                  <label className="border-2 border-dashed border-slate-200 hover:border-blue-500 hover:bg-blue-50/20 rounded-2xl p-5 flex flex-col items-center justify-center cursor-pointer transition-all group">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform mb-2">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-slate-700">
                      {isHindi ? 'छवि अपलोड करने के लिए क्लिक करें या ड्रैग और ड्रॉप करें' : 'Click to upload image or drag & drop'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1 text-center">
                      {isHindi
                        ? 'आधार, पैन कार्ड, फोटो या पीडीएफ (JPG, PNG, WebP, PDF अधिकतम 10MB)'
                        : 'Aadhaar, PAN card, photo, or PDF (JPG, PNG, WebP, PDF up to 10MB)'}
                    </p>
                    <input
                      type="file"
                      required
                      accept="image/jpeg,image/png,image/webp,image/jpg,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                          {previewUrl ? <ImageIcon className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-xs font-bold text-slate-800 truncate">{selectedFile.name}</p>
                          <p className="text-[10px] text-slate-400">
                            {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • {selectedFile.type || 'Document'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveSelectedFile}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title={isHindi ? 'गलत फ़ाइल हटाएं' : 'Remove wrong image'}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {previewUrl && (
                      <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-white max-h-48 flex items-center justify-center p-1">
                        <img
                          src={previewUrl}
                          alt="ID Preview"
                          className="w-full h-auto max-h-44 object-contain rounded-lg"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {isHindi ? 'फ़ाइल जमा करने के लिए तैयार' : 'File ready to submit'}
                      </span>
                      <label className="text-[11px] font-bold text-blue-600 hover:text-blue-700 cursor-pointer">
                        {isHindi ? 'फ़ाइल बदलें' : 'Change File'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/jpg,.pdf"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting || !selectedFile}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50"
                >
                  {submitting
                    ? (isHindi ? 'अपलोड हो रहा है...' : 'Uploading...')
                    : (isHindi ? 'अपलोड करें और जमा करें' : 'Upload & Submit')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Document Lightbox Modal */}
      {previewModalDoc && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-navy-800">{previewModalDoc.title}</h3>
                <p className="text-xs text-slate-400 capitalize">
                  {previewModalDoc.documentType.replace('_', ' ')} • {isHindi ? 'स्थिति' : 'Status'}: {previewModalDoc.status}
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
                  <span>{isHindi ? 'पूरा देखें' : 'Open Full'}</span>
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
                    <strong className="text-slate-700 font-mono">{previewModalDoc.documentNumber}</strong>
                  </span>
                )}
              </div>
              <div>
                {previewModalDoc.status === 'verified' ? (
                  <span className="text-emerald-600 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> {isHindi ? 'मालिक द्वारा सत्यापित' : 'Verified by Owner'}
                  </span>
                ) : (
                  <span className="text-amber-600 font-semibold flex items-center gap-1">
                    <Clock className="w-4 h-4" /> {isHindi ? 'सत्यापन की प्रतीक्षा में' : 'Awaiting Verification'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
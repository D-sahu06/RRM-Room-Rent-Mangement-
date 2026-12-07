'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  MessageSquareWarning,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  X
} from 'lucide-react';

export default function TenantComplaintsPage() {
  const { isHindi } = useLanguage();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form
  const [formData, setFormData] = useState({
    category: 'noise',
    againstRoom: '',
    priority: 'medium',
    description: ''
  });

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.get('/complaints');
      if (res.data?.success) {
        setComplaints(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setSubmitting(true);
      const res = await api.post('/complaints', formData);
      if (res.data?.success) {
        setToastMsg(isHindi ? 'शिकायत मकान मालिक को सफलतापूर्वक भेज दी गई है!' : 'Complaint submitted to property owner!');
        setIsModalOpen(false);
        setFormData({ category: 'noise', againstRoom: '', priority: 'medium', description: '' });
        fetchComplaints();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || (isHindi ? 'शिकायत जमा करने में विफल' : 'Failed to submit complaint'));
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryLabel = (cat: string) => {
    const map: Record<string, { en: string; hi: string }> = {
      noise: { en: 'Noise / Disturbance', hi: 'शोर / अशांति' },
      loud_music: { en: 'Loud Music at Night', hi: 'देर रात तेज़ संगीत' },
      cleanliness: { en: 'Cleanliness & Trash', hi: 'स्वच्छता और कचरा' },
      common_area: { en: 'Common Area Obstruction', hi: 'सामान्य क्षेत्र में रुकावट' },
      misbehavior: { en: 'Tenant Misbehavior', hi: 'किरायेदार का दुर्व्यवहार' },
      safety: { en: 'Safety / Lock Issue', hi: 'सुरक्षा / ताला समस्या' },
      other: { en: 'Other Concern', hi: 'अन्य समस्या' }
    };
    return map[cat] ? (isHindi ? map[cat].hi : map[cat].en) : cat.replace('_', ' ');
  };

  const getPriorityLabel = (pri: string) => {
    if (pri === 'urgent') return isHindi ? 'अत्यावश्यक' : 'urgent';
    if (pri === 'high') return isHindi ? 'उच्च' : 'high';
    if (pri === 'medium') return isHindi ? 'मध्यम' : 'medium';
    return isHindi ? 'कम' : 'low';
  };

  const getStatusLabel = (st: string) => {
    if (st === 'resolved') return isHindi ? 'हल किया गया' : 'resolved';
    if (st === 'rejected') return isHindi ? 'अस्वीकृत' : 'rejected';
    if (st === 'in_progress') return isHindi ? 'प्रगति पर' : 'in progress';
    return isHindi ? 'लंबित' : 'pending';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'शिकायत / समस्या दर्ज करें' : 'Raise Grievance / Complaint'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'अशांति, शोर, सामान्य क्षेत्र की समस्याओं और पड़ोस की चिंताओं की रिपोर्ट सीधे मकान मालिक को करें।'
              : 'Report disturbances, noise violations, common area issues, and neighborhood concerns directly to the owner.'}
          </p>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{isHindi ? 'नई शिकायत दर्ज करें' : 'Raise New Grievance'}</span>
        </button>
      </div>

      {toastMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Complaints Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'शिकायतें लोड हो रही हैं...' : 'Loading complaints...'}
          </div>
        ) : complaints.length === 0 ? (
          <div className="py-16 text-center">
            <MessageSquareWarning className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई शिकायत दर्ज नहीं है' : 'No grievances logged'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'यदि आप किसी समस्या का सामना कर रहे हैं तो नई शिकायत दर्ज करें पर क्लिक करें।'
                : 'Click Raise New Grievance if you are experiencing any issues.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'दायर तिथि' : 'Date Filed'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'श्रेणी' : 'Category'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'विवरण और मालिक की प्रतिक्रिया' : 'Description & Owner Response'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्राथमिकता' : 'Priority'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {getCategoryLabel(c.category)}
                      {c.againstRoom && (
                        <p className="text-[10px] text-slate-400">
                          {isHindi ? `संबंधित: कमरा ${c.againstRoom}` : `Re: Room ${c.againstRoom}`}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <p className="text-slate-800 font-medium leading-relaxed">{c.description}</p>
                      {c.ownerRemarks && (
                        <div className="mt-1.5 p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-900 text-[11px]">
                          <strong>{isHindi ? 'मालिक का जवाब:' : 'Landlord Response:'}</strong> {c.ownerRemarks}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        c.priority === 'urgent'
                          ? 'bg-rose-100 text-rose-700'
                          : c.priority === 'high'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {getPriorityLabel(c.priority)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge
                        variant={
                          c.status === 'resolved'
                            ? 'success'
                            : c.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {getStatusLabel(c.status)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Complaint Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'नई शिकायत दर्ज करें' : 'Raise New Grievance'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'समस्या श्रेणी *' : 'Issue Category *'}
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="noise">{isHindi ? 'शोर / अशांति' : 'Noise / Disturbance'}</option>
                    <option value="loud_music">{isHindi ? 'देर रात तेज़ आवाज़' : 'Loud Music at Night'}</option>
                    <option value="cleanliness">{isHindi ? 'स्वच्छता और कचरा' : 'Cleanliness & Trash'}</option>
                    <option value="common_area">{isHindi ? 'सामान्य क्षेत्र में रुकावट' : 'Common Area Obstruction'}</option>
                    <option value="misbehavior">{isHindi ? 'किरायेदार का दुर्व्यवहार' : 'Tenant Misbehavior'}</option>
                    <option value="safety">{isHindi ? 'सुरक्षा / ताला समस्या' : 'Safety / Lock Issue'}</option>
                    <option value="other">{isHindi ? 'अन्य समस्या' : 'Other Concern'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'प्राथमिकता' : 'Priority'}
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="low">{isHindi ? 'कम प्राथमिकता' : 'Low Priority'}</option>
                    <option value="medium">{isHindi ? 'मध्यम प्राथमिकता' : 'Medium Priority'}</option>
                    <option value="high">{isHindi ? 'उच्च प्राथमिकता' : 'High Priority'}</option>
                    <option value="urgent">{isHindi ? 'अत्यावश्यक' : 'Urgent'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'संबंधित कमरा / व्यक्ति (वैकल्पिक)' : 'Concerning Room / Person (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder={isHindi ? 'उदा. कमरा 202 या दूसरी मंजिल गलियारा' : 'e.g. Room 202 or 2nd Floor Corridor'}
                  value={formData.againstRoom}
                  onChange={(e) => setFormData({ ...formData, againstRoom: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'समस्या का विस्तार से वर्णन करें *' : 'Describe the Issue in Detail *'}
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder={
                    isHindi
                      ? 'कृपया बताएं कि क्या हुआ और यह कितने समय से हो रहा है...'
                      : 'Please describe what happened and how long this has been occurring...'
                  }
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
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
                    ? (isHindi ? 'जमा हो रहा है...' : 'Submitting...')
                    : (isHindi ? 'शिकायत जमा करें' : 'Submit Grievance')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

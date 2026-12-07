'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Wrench,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  UserCheck
} from 'lucide-react';

export default function TenantMaintenancePage() {
  const { isHindi } = useLanguage();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form
  const [formData, setFormData] = useState({
    category: 'plumbing',
    priority: 'medium',
    description: ''
  });

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await api.get('/maintenance');
      if (res.data?.success) {
        setTickets(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load maintenance tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setSubmitting(true);
      const res = await api.post('/maintenance', formData);
      if (res.data?.success) {
        setToastMsg(isHindi ? 'मरम्मत अनुरोध मकान मालिक को भेज दिया गया है!' : 'Maintenance request sent to owner!');
        setIsModalOpen(false);
        setFormData({ category: 'plumbing', priority: 'medium', description: '' });
        fetchTickets();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || (isHindi ? 'अनुरोध जमा करने में विफल' : 'Failed to submit request'));
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryLabel = (cat: string) => {
    const map: Record<string, { en: string; hi: string }> = {
      plumbing: { en: 'Plumbing & Taps', hi: 'नलसाजी एवं नल' },
      electricity: { en: 'Electrical Socket / Switch', hi: 'विद्युत सॉकेट / स्विच' },
      fan: { en: 'Ceiling Fan Repair', hi: 'छत पंखा मरम्मत' },
      light: { en: 'Lighting & Bulbs', hi: 'प्रकाश और बल्ब' },
      water: { en: 'Water Supply / Geyser', hi: 'जल आपूर्ति / गीजर' },
      door_lock: { en: 'Door Lock & Handle', hi: 'दरवाजा ताला और हैंडल' },
      furniture: { en: 'Bed / Furniture', hi: 'बिस्तर / फर्नीचर' },
      internet: { en: 'Wi-Fi Connection', hi: 'वाई-फाई कनेक्शन' },
      other: { en: 'Other Issue', hi: 'अन्य समस्या' }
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
    if (st === 'completed') return isHindi ? 'पूरा हुआ' : 'completed';
    if (st === 'rejected') return isHindi ? 'अस्वीकृत' : 'rejected';
    if (st === 'in_progress') return isHindi ? 'प्रगति पर' : 'in progress';
    return isHindi ? 'लंबित' : 'pending';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'रखरखाव और मरम्मत अनुरोध' : 'Maintenance & Repair Requests'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'नलसाजी (प्लंबिंग), बिजली के तार, जुड़नार, ताले और उपकरणों की मरम्मत का अनुरोध करें।'
              : 'Request repairs for plumbing, electrical wiring, fixtures, locks, and appliances.'}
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
          <span>{isHindi ? 'मरम्मत का अनुरोध करें' : 'Request Repair'}</span>
        </button>
      </div>

      {toastMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Tickets Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'मरम्मत अनुरोध लोड हो रहे हैं...' : 'Loading repair requests...'}
          </div>
        ) : tickets.length === 0 ? (
          <div className="py-16 text-center">
            <Wrench className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई सक्रिय मरम्मत अनुरोध नहीं है' : 'No active maintenance requests'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'यदि आपके कमरे में किसी चीज़ की मरम्मत की आवश्यकता है तो मरम्मत का अनुरोध करें पर क्लिक करें।'
                : 'Click Request Repair if you need any fixtures repaired in your room.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'तारीख' : 'Date'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'श्रेणी' : 'Category'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'समस्या विवरण' : 'Issue Description'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'नियुक्त तकनीशियन' : 'Assigned Technician'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'प्राथमिकता' : 'Priority'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(t.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {getCategoryLabel(t.category)}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <p className="text-slate-800 font-medium leading-relaxed">{t.description}</p>
                      {t.ownerRemarks && (
                        <p className="text-[10px] text-emerald-700 mt-1 font-medium">
                          {isHindi ? 'मालिक:' : 'Owner:'} {t.ownerRemarks}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">
                      {t.assignedTo ? (
                        <span className="inline-flex items-center gap-1 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                          <UserCheck className="w-3 h-3" />
                          <span>{t.assignedTo}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">
                          {isHindi ? 'अनिर्दिष्ट' : 'Unassigned'}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        t.priority === 'urgent'
                          ? 'bg-rose-100 text-rose-700'
                          : t.priority === 'high'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {getPriorityLabel(t.priority)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge
                        variant={
                          t.status === 'completed'
                            ? 'success'
                            : t.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {getStatusLabel(t.status)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Repair Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'कमरे की मरम्मत का अनुरोध करें' : 'Request Room Repair'}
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
                    {isHindi ? 'मरम्मत श्रेणी *' : 'Repair Category *'}
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="plumbing">{isHindi ? 'नलसाजी एवं नल' : 'Plumbing & Taps'}</option>
                    <option value="electricity">{isHindi ? 'विद्युत सॉकेट / स्विच' : 'Electrical Socket / Switch'}</option>
                    <option value="fan">{isHindi ? 'छत पंखा मरम्मत' : 'Ceiling Fan Repair'}</option>
                    <option value="light">{isHindi ? 'प्रकाश और बल्ब' : 'Lighting & Bulbs'}</option>
                    <option value="water">{isHindi ? 'जल आपूर्ति / गीजर' : 'Water Supply / Geyser'}</option>
                    <option value="door_lock">{isHindi ? 'दरवाजा ताला और हैंडल' : 'Door Lock & Handle'}</option>
                    <option value="furniture">{isHindi ? 'बिस्तर / फर्नीचर' : 'Bed / Furniture'}</option>
                    <option value="internet">{isHindi ? 'वाई-फाई कनेक्शन' : 'Wi-Fi Connection'}</option>
                    <option value="other">{isHindi ? 'अन्य समस्या' : 'Other Issue'}</option>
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
                    <option value="low">{isHindi ? 'कम' : 'Low'}</option>
                    <option value="medium">{isHindi ? 'मध्यम' : 'Medium'}</option>
                    <option value="high">{isHindi ? 'उच्च' : 'High'}</option>
                    <option value="urgent">{isHindi ? 'अत्यावश्यक' : 'Urgent'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'समस्या का वर्णन करें *' : 'Describe the Problem *'}
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder={
                    isHindi
                      ? 'उदा. बाथरूम का नल लगातार टपक रहा है या पंखे से आवाज़ आ रही है...'
                      : 'e.g. Bathroom tap is leaking continuously or ceiling fan is making clicking sound...'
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
                    ? (isHindi ? 'भेजा जा रहा है...' : 'Sending...')
                    : (isHindi ? 'अनुरोध भेजें' : 'Send Request')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

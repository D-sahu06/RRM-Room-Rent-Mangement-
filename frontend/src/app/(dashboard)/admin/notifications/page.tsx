'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Bell,
  Send,
  CheckCircle2,
  Users,
  Shield,
  X,
  AlertCircle
} from 'lucide-react';

export default function AdminNotificationsPage() {
  const { isHindi } = useLanguage();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState<'owner' | 'tenant'>('owner');

  const fetchNotifs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notifications');
      if (res.data?.success) {
        setNotifications(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setSubmitting(true);
      const res = await api.post('/notifications/send', {
        title,
        message,
        type: 'system',
        broadcastRole: targetRole
      });

      if (res.data?.success) {
        setToastMsg(
          isHindi
            ? `सभी ${targetRole === 'owner' ? 'मकान मालिकों' : 'किरायेदारों'} को नोटिस भेज दिया गया है!`
            : `Broadcast notice delivered to all ${targetRole} accounts!`
        );
        setIsModalOpen(false);
        setTitle('');
        setMessage('');
        fetchNotifs();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || (isHindi ? 'प्रसारण भेजने में विफल' : 'Failed to send broadcast'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'प्लेटफ़ॉर्म प्रसारण और सूचनाएं' : 'Platform Broadcasts & Alerts'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'सभी उपयोगकर्ताओं को प्लेटफ़ॉर्म घोषणाएं, अनुपालन अपडेट और आपातकालीन सूचनाएं प्रकाशित करें।'
              : 'Publish platform announcements, compliance updates, and emergency notices to all users.'}
          </p>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
        >
          <Send className="w-4 h-4" />
          <span>{isHindi ? 'प्लेटफ़ॉर्म प्रसारण प्रकाशित करें' : 'Publish Platform Broadcast'}</span>
        </button>
      </div>

      {toastMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Notifications List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'सूचनाएं लोड हो रही हैं...' : 'Loading alerts...'}
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-16 text-center">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'अभी तक कोई प्रसारण नोटिस प्रकाशित नहीं हुआ है' : 'No broadcast notices published yet'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'सभी मकान मालिकों या किरायेदारों को अलर्ट भेजने के लिए प्लेटफ़ॉर्म प्रसारण प्रकाशित करें पर क्लिक करें।'
                : 'Click Publish Platform Broadcast to send an alert to all landlords or tenants.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {notifications.map((n) => (
              <div key={n._id} className="p-4 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex-shrink-0 mt-0.5">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-navy-800 text-sm">{n.title}</p>
                  <p className="text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-[10px] text-slate-400 mt-2 font-medium">{formatDate(n.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Broadcast Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'सिस्टम प्रसारण प्रकाशित करें' : 'Publish System Broadcast'}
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

            <form onSubmit={handleBroadcast} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'लक्षित दर्शक *' : 'Target Audience *'}
                </label>
                <select
                  value={targetRole}
                  onChange={(e: any) => setTargetRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="owner">{isHindi ? 'सभी संपत्ति मालिक / मकान मालिक' : 'All Property Owners / Landlords'}</option>
                  <option value="tenant">{isHindi ? 'सभी सक्रिय किरायेदार' : 'All Active Tenants'}</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'नोटिस शीर्षक *' : 'Notice Headline *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isHindi ? 'उदा. निर्धारित सिस्टम रखरखाव' : 'e.g. Scheduled System Maintenance'}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'नोटिस विवरण *' : 'Notice Description *'}
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder={isHindi ? 'प्रसारण संदेश दर्ज करें...' : 'Enter the broadcast message...'}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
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
                    ? (isHindi ? 'प्रसारित हो रहा है...' : 'Broadcasting...')
                    : (isHindi ? 'प्रसारण प्रकाशित करें' : 'Publish Broadcast')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import {
  Bell,
  CheckCircle2,
  CreditCard,
  MessageSquareWarning,
  Wrench,
  Zap,
  Check,
  X,
  Send,
  Calendar,
  AlertCircle,
  Clock,
  Sparkles,
  Plane,
  Trash2
} from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';

export default function TenantNotificationsPage() {
  const { isHindi } = useLanguage();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Send to Landlord modal state
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: 'Out of Station',
    type: 'out_of_station',
    startDate: '',
    endDate: '',
    singleDate: '',
    dateMode: 'range', // 'range' | 'single'
    priority: 'alert', // 'alert' | 'normal'
    message: ''
  });

  const fetchNotifications = async () => {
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
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`, {});
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all', {});
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setToastMsg('All notifications marked as read.');
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      setDeletingId(id);
      const res = await api.delete(`/notifications/${id}`);
      if (res.data?.success) {
        setNotifications((prev) => prev.filter((n) => n._id !== id));
        setToastMsg(isHindi ? 'सूचना सफलतापूर्वक हटाई गई।' : 'Notification deleted successfully.');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || (isHindi ? 'सूचना हटाने में विफल' : 'Failed to delete notification'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleSendToOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    let formattedDate = '';
    if (formData.dateMode === 'range' && (formData.startDate || formData.endDate)) {
      if (formData.startDate && formData.endDate) {
        formattedDate = `${formData.startDate} to ${formData.endDate}`;
      } else {
        formattedDate = formData.startDate || formData.endDate;
      }
    } else if (formData.singleDate) {
      formattedDate = formData.singleDate;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/notifications/send', {
        title: formData.title.trim(),
        message: formData.message.trim(),
        type: formData.type,
        eventDate: formattedDate,
        priority: formData.priority
      });

      if (res.data?.success) {
        setToastMsg('Notification sent to your landlord successfully!');
        setIsSendModalOpen(false);
        setFormData({
          title: 'Out of Station',
          type: 'out_of_station',
          startDate: '',
          endDate: '',
          singleDate: '',
          dateMode: 'range',
          priority: 'alert',
          message: ''
        });
        fetchNotifications();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to send notification');
    } finally {
      setSubmitting(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'payment':
        return <CreditCard className="w-4 h-4 text-emerald-600" />;
      case 'complaint':
        return <MessageSquareWarning className="w-4 h-4 text-amber-600" />;
      case 'maintenance':
        return <Wrench className="w-4 h-4 text-blue-600" />;
      case 'electricity':
        return <Zap className="w-4 h-4 text-amber-500" />;
      case 'out_of_station':
        return <Plane className="w-4 h-4 text-indigo-600" />;
      default:
        return <Bell className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">Notifications & Announcements</h1>
          <p className="text-sm text-slate-500 mt-1">
            Official announcements, payment approvals, and direct communication with your landlord.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              setErrorMsg('');
              setIsSendModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
          >
            <Send className="w-4 h-4" />
            <span>Notify Landlord</span>
          </button>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Mark All Read
            </button>
          )}
        </div>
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
          <div className="py-20 text-center text-xs text-slate-400">Loading notices...</div>
        ) : notifications.length === 0 ? (
          <div className="py-16 text-center">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">No notifications</p>
            <p className="text-xs text-slate-400 mt-1">You are all caught up with your residency notices.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`p-4 flex items-start justify-between gap-4 transition-colors ${
                  n.isRead ? 'bg-white' : 'bg-blue-50/40'
                }`}
              >
                <div className="flex items-start gap-3 flex-1">
                  <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-xs flex-shrink-0 mt-0.5">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <p className="font-bold text-navy-800 text-sm">{n.title}</p>
                      {n.priority === 'alert' || n.priority === 'urgent' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> ALERT
                        </span>
                      ) : null}
                      {n.senderName && (
                        <span className="text-[11px] font-semibold text-slate-500">
                          From: {n.senderName}
                        </span>
                      )}
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
                      )}
                    </div>

                    <p className="text-slate-600 mt-1 leading-relaxed text-xs">{n.message}</p>

                    <div className="flex items-center flex-wrap gap-3 mt-2">
                      {n.eventDate && (
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold">
                          <Calendar className="w-3 h-3 text-blue-600" />
                          <span>Notice Date: {n.eventDate}</span>
                        </div>
                      )}
                      <p className="text-[10px] text-slate-400 font-medium">
                        {formatDate(n.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkRead(n._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                      title={isHindi ? 'पढ़ा हुआ करें' : 'Mark as read'}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteNotification(n._id)}
                    disabled={deletingId === n._id}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50"
                    title={isHindi ? 'सूचना हटाएं' : 'Delete notification'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Send Notification to Landlord Modal */}
      {isSendModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-navy-800">Send Notice to Landlord</h2>
                  <p className="text-[11px] text-slate-400">Direct notification sent to property owner</p>
                </div>
              </div>
              <button
                onClick={() => setIsSendModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSendToOwner} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Notice Subject / Title *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Out of Station, Rent Notice, Visiting Home"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <select
                    value={formData.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      let t = 'tenant_notice';
                      if (val === 'Out of Station') t = 'out_of_station';
                      setFormData({ ...formData, title: val, type: t });
                    }}
                    className="px-2.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium"
                  >
                    <option value="Out of Station">Out of Station</option>
                    <option value="Late Rent Notice">Late Rent Notice</option>
                    <option value="Vacation / Travel">Vacation / Travel</option>
                    <option value="Maintenance Request">Maintenance Notice</option>
                    <option value="General Update">General Update</option>
                  </select>
                </div>
              </div>

              {/* Date Option */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-700 font-bold flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    <span>Date Option (Absence / Event Date) *</span>
                  </label>
                  <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, dateMode: 'range' })}
                      className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                        formData.dateMode === 'range' ? 'bg-blue-600 text-white' : 'text-slate-600'
                      }`}
                    >
                      Date Range
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, dateMode: 'single' })}
                      className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                        formData.dateMode === 'single' ? 'bg-blue-600 text-white' : 'text-slate-600'
                      }`}
                    >
                      Single Date
                    </button>
                  </div>
                </div>

                {formData.dateMode === 'range' ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold block mb-0.5">From Date</span>
                      <input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-800"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold block mb-0.5">To Date</span>
                      <input
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-800"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <input
                      type="date"
                      value={formData.singleDate}
                      onChange={(e) => setFormData({ ...formData, singleDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800"
                    />
                  </div>
                )}
                <p className="text-[10px] text-slate-400">
                  Example: If you will be out of station from 02 to 08, choose your dates above.
                </p>
              </div>

              {/* Alert Option */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Notification Alert Option *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, priority: 'alert' })}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                      formData.priority === 'alert'
                        ? 'border-rose-300 bg-rose-50 text-rose-800 ring-2 ring-rose-400/20'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                    <div>
                      <div className="font-bold text-xs">Alert Landlord</div>
                      <div className="text-[10px] text-slate-500">Highlights with urgent notice tag</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, priority: 'normal' })}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                      formData.priority === 'normal'
                        ? 'border-blue-300 bg-blue-50 text-blue-800 ring-2 ring-blue-400/20'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Bell className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <div>
                      <div className="font-bold text-xs">Standard Notice</div>
                      <div className="text-[10px] text-slate-500">Regular info announcement</div>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Message Details *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. I am not available in room from 02 to 08 due to family function. Keys will be locked."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsSendModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Sending...' : 'Send Notice'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
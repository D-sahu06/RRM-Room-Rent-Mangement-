'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Bell,
  CheckCircle2,
  Clock,
  Send,
  Check,
  X,
  CreditCard,
  MessageSquareWarning,
  Wrench,
  Zap,
  Info,
  Calendar,
  AlertCircle,
  Plane,
  DoorOpen,
  User,
  Users,
  Shield,
  Radio,
  Edit2,
  Trash2
} from 'lucide-react';

export default function OwnerNotificationsPage() {
  const { isHindi } = useLanguage();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Send Notice Modal State
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [targetType, setTargetType] = useState<'all_tenants' | 'single_tenant' | 'superadmin'>('all_tenants');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [rooms, setRooms] = useState<any[]>([]);
  const [tenants, setTenants] = useState<any[]>([]);
  const [loadingTargets, setLoadingTargets] = useState(false);

  const [sendTitle, setSendTitle] = useState('');
  const [sendMessage, setSendMessage] = useState('');
  const [sendDate, setSendDate] = useState('');
  const [sendPriority, setSendPriority] = useState<'normal' | 'alert'>('normal');
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Edit Notice Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingNotif, setEditingNotif] = useState<any>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editMessage, setEditMessage] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editPriority, setEditPriority] = useState<'normal' | 'alert'>('normal');
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editErrorMsg, setEditErrorMsg] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notifications');
      if (res.data?.success) {
        setNotifications(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoomsAndTenants = async () => {
    try {
      setLoadingTargets(true);
      const [roomsRes, tenantsRes] = await Promise.all([
        api.get('/rooms').catch(() => ({ data: { data: [] } })),
        api.get('/tenants').catch(() => ({ data: { data: [] } }))
      ]);

      if (roomsRes.data?.data) {
        setRooms(roomsRes.data.data);
      }
      if (tenantsRes.data?.data) {
        setTenants(tenantsRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load rooms and tenants:', err);
    } finally {
      setLoadingTargets(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchRoomsAndTenants();
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`, {});
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err: any) {
      console.error('Failed to mark read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all', {});
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setToastMsg(isHindi ? 'सभी सूचनाएं पढ़ी हुई चिह्नित की गईं।' : 'All notifications marked as read.');
    } catch (err: any) {
      console.error('Failed to mark all read:', err);
    }
  };

  const handleOpenEditModal = (n: any) => {
    setEditingNotif(n);
    setEditTitle(n.title || '');
    setEditMessage(n.message || '');
    setEditDate(n.eventDate || '');
    setEditPriority(n.priority === 'alert' || n.priority === 'urgent' ? 'alert' : 'normal');
    setEditErrorMsg('');
    setIsEditModalOpen(true);
  };

  const handleUpdateNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNotif) return;
    setEditErrorMsg('');
    try {
      setEditSubmitting(true);
      const res = await api.put(`/notifications/${editingNotif._id}`, {
        title: editTitle.trim(),
        message: editMessage.trim(),
        eventDate: editDate.trim() || undefined,
        priority: editPriority
      });
      if (res.data?.success) {
        setToastMsg(isHindi ? 'सूचना सफलतापूर्वक अपडेट की गई।' : 'Notice updated successfully.');
        setIsEditModalOpen(false);
        setEditingNotif(null);
        fetchNotifications();
      }
    } catch (err: any) {
      setEditErrorMsg(err.response?.data?.message || (isHindi ? 'अपडेट करने में विफल' : 'Failed to update notice'));
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteNotification = async (id: string) => {
    if (!confirm(isHindi ? 'क्या आप इस सूचना को हटाना चाहते हैं?' : 'Are you sure you want to delete this notification?')) return;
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

  // Two-way synchronization when room is changed
  const handleRoomChange = (roomId: string) => {
    setSelectedRoomId(roomId);
    if (!roomId) {
      return;
    }
    const matchingTenant = tenants.find(
      (t) => (t.roomId?._id || t.roomId) === roomId && t.occupancyStatus === 'active'
    );
    if (matchingTenant) {
      setSelectedTenantId(matchingTenant._id);
    } else {
      setSelectedTenantId('');
    }
  };

  // Two-way synchronization when tenant is changed
  const handleTenantChange = (tenantId: string) => {
    setSelectedTenantId(tenantId);
    if (!tenantId) {
      return;
    }
    const matchingTenant = tenants.find((t) => t._id === tenantId);
    if (matchingTenant?.roomId?._id) {
      setSelectedRoomId(matchingTenant.roomId._id);
    } else if (matchingTenant?.roomId) {
      setSelectedRoomId(matchingTenant.roomId);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (targetType === 'single_tenant' && !selectedTenantId && !selectedRoomId) {
      setErrorMsg(isHindi ? 'कृपया एक कमरा या किराएदार चुनें।' : 'Please select a specific Room or Tenant.');
      return;
    }

    try {
      setSubmitting(true);
      const payload: any = {
        title: sendTitle.trim(),
        message: sendMessage.trim(),
        type: 'system',
        eventDate: sendDate.trim() || undefined,
        priority: sendPriority,
        targetType
      };

      if (targetType === 'single_tenant') {
        if (selectedTenantId) {
          payload.tenantId = selectedTenantId;
        } else if (selectedRoomId) {
          payload.roomId = selectedRoomId;
        }
      } else if (targetType === 'superadmin') {
        payload.targetRole = 'superadmin';
      } else {
        payload.broadcastRole = 'tenant';
      }

      const res = await api.post('/notifications/send', payload);

      if (res.data?.success) {
        setToastMsg(res.data.message || (isHindi ? 'सूचना सफलतापूर्वक भेजी गई!' : 'Notification sent successfully!'));
        setIsSendModalOpen(false);
        setSendTitle('');
        setSendMessage('');
        setSendDate('');
        setSendPriority('normal');
        setSelectedRoomId('');
        setSelectedTenantId('');
        setTargetType('all_tenants');
        fetchNotifications();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || (isHindi ? 'सूचना भेजने में विफल' : 'Failed to send notification'));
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
        return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  const selectedTenantObj = tenants.find((t) => t._id === selectedTenantId);
  const selectedRoomObj = rooms.find((r) => (r._id || r.id) === selectedRoomId);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'सूचनाएं और अलर्ट (Alerts & Notifications)' : 'Alerts & Notifications'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'किराएदार भुगतान, दस्तावेज़ जमा, अनुपस्थिति नोटिस और संपत्ति अलर्ट से अपडेट रहें।'
              : 'Stay updated with tenant payments, document submissions, absence notices, and property alerts.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
            >
              {isHindi ? 'सभी पढ़ा हुआ करें' : 'Mark All Read'}
            </button>
          )}
          <button
            onClick={() => {
              setErrorMsg('');
              setIsSendModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all active:scale-95"
          >
            <Send className="w-4 h-4" />
            <span>{isHindi ? 'सूचना भेजें (Send Notice)' : 'Send Notice / Alert'}</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Notifications List Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-600" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              {isHindi ? 'हालिया सूचनाएं' : 'Recent Notifications'}
            </h2>
          </div>
          {unreadCount > 0 && (
            <Badge variant="warning" size="sm">
              {unreadCount} {isHindi ? 'नई सूचनाएं' : 'Unread'}
            </Badge>
          )}
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400">
            {isHindi ? 'सूचनाएं लोड हो रही हैं...' : 'Loading notifications...'}
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-16 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई नई सूचना नहीं है' : 'All caught up!'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi ? 'आपके पास इस समय कोई नई सूचना नहीं है।' : 'No notifications to display right now.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`p-4 flex items-start justify-between gap-4 transition-colors ${
                  !n.isRead ? 'bg-blue-50/30 font-medium' : 'hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-xl bg-slate-100 flex-shrink-0 mt-0.5">
                    {getIcon(n.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-navy-800">{n.title}</p>
                      {n.priority === 'alert' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                          {isHindi ? '🚨 जरूरी' : '🚨 Urgent'}
                        </span>
                      )}
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      )}
                    </div>
                    {n.senderName && (
                      <p className="text-[11px] text-blue-600 font-semibold mt-0.5">
                        {isHindi ? 'प्रेषक' : 'From'}: {n.senderName}
                      </p>
                    )}
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed whitespace-pre-line">
                      {n.message}
                    </p>

                    <div className="flex items-center flex-wrap gap-3 mt-2">
                      {n.eventDate && (
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-[11px] font-bold">
                          <Calendar className="w-3 h-3 text-indigo-600" />
                          <span>{isHindi ? 'दिनांक' : 'Notice Date'}: {n.eventDate}</span>
                        </div>
                      )}
                      <p className="text-[10px] text-slate-400 font-medium">{formatDate(n.createdAt)}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleOpenEditModal(n)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    title={isHindi ? 'संपादित करें (Edit)' : 'Edit notice'}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkRead(n._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                      title={isHindi ? 'पढ़ा हुआ करें' : 'Mark as read'}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteNotification(n._id)}
                    disabled={deletingId === n._id}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50"
                    title={isHindi ? 'हटाएं (Delete)' : 'Delete notice'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Send Notice / Targeted Direct Notification Modal */}
      {isSendModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-navy-800">
                  {targetType === 'all_tenants'
                    ? (isHindi ? 'सभी किराएदारों को सूचना भेजें' : 'Broadcast Notice to All Tenants')
                    : targetType === 'single_tenant'
                    ? (isHindi ? 'विशिष्ट कमरा / किराएदार को डायरेक्ट सूचना' : 'Direct Notification to Specific Room & Tenant')
                    : (isHindi ? 'सुपर एडमिन को सूचना भेजें' : 'Send Notice to Super Admin Support')}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isHindi
                    ? 'सभी किराएदारों को या किसी विशेष कमरे और किराएदार को सूचना भेजें'
                    : 'Target all tenants or select a particular room, tenant, or role.'}
                </p>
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

            <form onSubmit={handleSendNotification} className="space-y-4 text-xs">
              {/* Recipient Audience Selector */}
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  {isHindi ? 'प्राप्तकर्ता चुनें (Recipient Target) *' : 'Target Recipient / Audience *'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setTargetType('all_tenants')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      targetType === 'all_tenants'
                        ? 'bg-blue-50 border-blue-400 text-blue-800 font-bold shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <Users className="w-4 h-4 text-blue-600" />
                      <span className="text-xs">{isHindi ? 'सभी किराएदार' : 'All Tenants'}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-normal">
                      {isHindi ? 'पूरी प्रॉपर्टी ब्रॉडकास्ट' : 'Broadcast to all'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTargetType('single_tenant')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      targetType === 'single_tenant'
                        ? 'bg-blue-50 border-blue-400 text-blue-800 font-bold shadow-sm ring-1 ring-blue-400/40'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <User className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs">{isHindi ? 'विशेष कमरा / नाम' : 'Particular Room'}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-normal">
                      {isHindi ? 'डायरेक्ट एक व्यक्ति को' : 'Specific tenant/room'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTargetType('superadmin')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      targetType === 'superadmin'
                        ? 'bg-blue-50 border-blue-400 text-blue-800 font-bold shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <Shield className="w-4 h-4 text-purple-600" />
                      <span className="text-xs">{isHindi ? 'सुपर एडमिन' : 'Super Admin'}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-normal">
                      {isHindi ? 'सिस्टम एडमिन को' : 'Platform support'}
                    </p>
                  </button>
                </div>
              </div>

              {/* Conditional: Particular Room and Tenant Name Selector */}
              {targetType === 'single_tenant' && (
                <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 space-y-3 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-indigo-900 flex items-center gap-1.5">
                      <DoorOpen className="w-3.5 h-3.5 text-indigo-600" />
                      {isHindi ? 'कमरा और किराएदार का चयन करें' : 'Select Particular Room & Tenant'}
                    </span>
                    <span className="text-[10px] text-indigo-600 font-medium">
                      {loadingTargets
                        ? (isHindi ? 'लोड हो रहा है...' : 'Loading...')
                        : `${tenants.filter((t) => t.occupancyStatus === 'active').length} ${
                            isHindi ? 'सक्रिय किराएदार' : 'active tenants'
                          }`}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Room Selector Dropdown */}
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        {isHindi ? 'कमरा चुनें (Select Room)' : '1. Select Room'}
                      </label>
                      <select
                        value={selectedRoomId}
                        onChange={(e) => handleRoomChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      >
                        <option value="">
                          {isHindi ? '-- कमरा चुनें (वैकल्पिक) --' : '-- Select Room (Optional) --'}
                        </option>
                        {rooms.map((room) => {
                          const occTenant = tenants.find(
                            (t) =>
                              (t.roomId?._id || t.roomId) === (room._id || room.id) &&
                              t.occupancyStatus === 'active'
                          );
                          return (
                            <option key={room._id || room.id} value={room._id || room.id}>
                              {isHindi ? 'कमरा' : 'Room'} {room.roomNumber} (
                              {isHindi ? 'मंजिल' : 'Floor'} {room.floor || 0}) —{' '}
                              {occTenant ? `Occupied (${occTenant.fullName})` : 'Vacant'}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Tenant Name Selector Dropdown */}
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        {isHindi ? 'किराएदार का नाम चुनें *' : '2. Select Tenant Name *'}
                      </label>
                      <select
                        value={selectedTenantId}
                        onChange={(e) => handleTenantChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      >
                        <option value="">
                          {isHindi ? '-- किराएदार चुनें * --' : '-- Select Tenant Name * --'}
                        </option>
                        {tenants
                          .filter((t) => t.occupancyStatus === 'active')
                          .map((t) => (
                            <option key={t._id} value={t._id}>
                              {t.fullName} • Room {t.roomId?.roomNumber || '—'} ({t.mobileNumber})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  {/* Target summary pill */}
                  {selectedTenantObj ? (
                    <div className="p-2.5 rounded-xl bg-white border border-indigo-200 flex items-center justify-between text-[11px] text-indigo-950">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>
                          {isHindi ? 'डायरेक्ट भेजा जाएगा' : 'Direct Notice Target'}:{' '}
                          <strong className="font-bold text-navy-900">{selectedTenantObj.fullName}</strong>
                          {selectedTenantObj.roomId?.roomNumber ? (
                            <span className="ml-1 text-slate-500">
                              (Room {selectedTenantObj.roomId.roomNumber})
                            </span>
                          ) : null}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">
                        {selectedTenantObj.mobileNumber}
                      </span>
                    </div>
                  ) : selectedRoomObj && !selectedTenantId ? (
                    <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                      <span>
                        {isHindi
                          ? `कमरा ${selectedRoomObj.roomNumber} खाली है। कृपया किराएदार सूची से चयन करें।`
                          : `Room ${selectedRoomObj.roomNumber} is currently vacant. Please pick an active tenant.`}
                      </span>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Notice Title */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'सूचना का शीर्षक *' : 'Notice Title *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    isHindi
                      ? 'उदा. रविवार को पानी की टंकी की सफाई'
                      : 'e.g. Water Tank Cleaning / Rent Due Reminder'
                  }
                  value={sendTitle}
                  onChange={(e) => setSendTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Event / Action Date */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'दिनांक या समय (वैकल्पिक)' : 'Event / Action Date (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder={
                    isHindi
                      ? 'उदा. 26 Nov 2026 या 10:00 AM - 2:00 PM'
                      : 'e.g. 26 Nov 2026 or 10:00 AM - 2:00 PM'
                  }
                  value={sendDate}
                  onChange={(e) => setSendDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Alert Priority */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'प्राथमिकता (Alert Priority) *' : 'Alert Priority *'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSendPriority('normal')}
                    className={`p-2 rounded-xl border text-xs font-semibold transition-colors ${
                      sendPriority === 'normal'
                        ? 'bg-blue-50 border-blue-300 text-blue-700'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {isHindi ? 'सामान्य सूचना' : 'Standard Notice'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSendPriority('alert')}
                    className={`p-2 rounded-xl border text-xs font-semibold transition-colors ${
                      sendPriority === 'alert'
                        ? 'bg-rose-50 border-rose-300 text-rose-700'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {isHindi ? '🚨 जरूरी अलर्ट (Urgent Alert)' : '🚨 Urgent Alert'}
                  </button>
                </div>
              </div>

              {/* Message Content */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'संदेश सामग्री (Message Content) *' : 'Message Content *'}
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder={
                    isHindi
                      ? 'उदा. कृपया आवश्यक पानी एकत्र कर लें क्योंकि मुख्य टंकी की सफाई सुबह 10 से दोपहर 2 बजे तक होगी।'
                      : 'e.g. Please store necessary water as the main tank will be cleaned between 10 AM and 2 PM.'
                  }
                  value={sendMessage}
                  onChange={(e) => setSendMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsSendModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50 active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {submitting
                      ? isHindi
                        ? 'भेजा जा रहा है...'
                        : 'Sending...'
                      : targetType === 'all_tenants'
                      ? isHindi
                        ? 'ब्रॉडकास्ट भेजें'
                        : 'Send Broadcast'
                      : targetType === 'single_tenant'
                      ? isHindi
                        ? 'डायरेक्ट सूचना भेजें'
                        : 'Send Direct Notification'
                      : isHindi
                      ? 'सुपर एडमिन को भेजें'
                      : 'Send to Super Admin'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Notice Modal */}
      {isEditModalOpen && editingNotif && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-navy-800">
                  {isHindi ? 'सूचना संपादित करें (Edit Notice)' : 'Edit Notice / Announcement'}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isHindi ? 'शीर्षक, संदेश या तिथि में संशोधन करें' : 'Update the announcement details, event date, or priority.'}
                </p>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingNotif(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editErrorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{editErrorMsg}</span>
              </div>
            )}

            <form onSubmit={handleUpdateNotification} className="space-y-4 text-xs">
              {/* Notice Title */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'सूचना का शीर्षक *' : 'Notice Title *'}
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Event Date */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'दिनांक या समय (वैकल्पिक)' : 'Event / Action Date (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. 26 Nov 2026 or 10:00 AM - 2:00 PM"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Alert Priority */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'प्राथमिकता (Alert Priority) *' : 'Alert Priority *'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditPriority('normal')}
                    className={`p-2 rounded-xl border text-xs font-semibold transition-colors ${
                      editPriority === 'normal'
                        ? 'bg-blue-50 border-blue-300 text-blue-700'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {isHindi ? 'सामान्य सूचना' : 'Standard Notice'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditPriority('alert')}
                    className={`p-2 rounded-xl border text-xs font-semibold transition-colors ${
                      editPriority === 'alert'
                        ? 'bg-rose-50 border-rose-300 text-rose-700'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {isHindi ? '🚨 जरूरी अलर्ट (Urgent Alert)' : '🚨 Urgent Alert'}
                  </button>
                </div>
              </div>

              {/* Message Content */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'संदेश सामग्री (Message Content) *' : 'Message Content *'}
                </label>
                <textarea
                  required
                  rows={4}
                  value={editMessage}
                  onChange={(e) => setEditMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingNotif(null);
                  }}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50 active:scale-95"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>
                    {editSubmitting
                      ? isHindi
                        ? 'सहेज रहे हैं...'
                        : 'Saving...'
                      : isHindi
                      ? 'बदलाव सहेजें'
                      : 'Save Changes'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

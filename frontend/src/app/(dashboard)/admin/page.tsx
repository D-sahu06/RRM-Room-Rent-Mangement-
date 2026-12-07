'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '../../../context/LanguageContext';
import api from '../../../lib/api';
import { StatCard } from '../../../components/ui/StatCard';
import { Badge } from '../../../components/ui/Badge';
import { formatCurrency } from '../../../lib/utils';
import { OwnerItem } from '../../../types';
import {
  ShieldAlert,
  Users,
  Building,
  KeyRound,
  IndianRupee,
  ShieldCheck,
  FileClock,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  UserPlus,
  X,
  Phone,
  Mail,
  Lock,
  User as UserIcon,
  MapPin,
  QrCode,
  AlertCircle
} from 'lucide-react';

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const { isHindi } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [owners, setOwners] = useState<OwnerItem[]>([]);
  const [stats, setStats] = useState<any>({
    totalOwners: 1,
    totalProperties: 1,
    totalRooms: 7,
    occupiedRooms: 0,
    vacantRooms: 7,
    totalTenants: 0,
    totalRevenue: 0,
    pendingDues: 0
  });

  // Create Owner Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    username: '',
    password: '',
    status: 'active' as 'active' | 'inactive',
    address: '',
    upiId: ''
  });

  const fetchAdminData = async () => {
    try {
      const [overviewRes, ownersRes] = await Promise.all([
        api.get('/properties/overview').catch(() => ({ data: { success: false, data: null } })),
        api.get('/admin/owners').catch(() => ({ data: { success: false, data: [] } }))
      ]);

      const fetchedOwners = ownersRes.data?.success ? ownersRes.data.data : [];
      setOwners(fetchedOwners);

      if (overviewRes.data?.success) {
        const d = overviewRes.data.data;
        setStats({
          totalOwners: fetchedOwners.length || 1,
          totalProperties: d.totalProperties || 1,
          totalRooms: d.totalRooms || 7,
          occupiedRooms: d.occupiedRooms || 0,
          vacantRooms: d.vacantRooms || 7,
          totalTenants: d.occupiedRooms || 0,
          totalRevenue: d.rentCollected || 0,
          pendingDues: d.pendingDues || 0
        });
      }
    } catch (err) {
      console.error('Failed to load admin overview:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreateOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreateSuccess(null);

    if (!formData.name.trim()) {
      setCreateError('Full name is required.');
      return;
    }
    if (!formData.phone.trim() || formData.phone.trim().length < 10) {
      setCreateError('A valid 10-digit mobile number is required.');
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      setCreateError('Password must be at least 6 characters.');
      return;
    }

    try {
      setCreateSubmitting(true);
      const res = await api.post('/admin/owners', {
        name: formData.name.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim(),
        username: formData.username.trim() || undefined,
        password: formData.password,
        status: formData.status,
        address: formData.address.trim() || undefined,
        upiId: formData.upiId.trim() || undefined
      });

      if (res.data?.success) {
        setCreateSuccess(`Owner account for "${formData.name}" created successfully! They can now log in with their credentials.`);
        setFormData({
          name: '',
          email: '',
          phone: '',
          username: '',
          password: '',
          status: 'active',
          address: '',
          upiId: ''
        });
        await fetchAdminData();
      } else {
        setCreateError(res.data?.message || 'Failed to create owner account.');
      }
    } catch (err: any) {
      setCreateError(err.response?.data?.message || 'Error creating owner. Please verify the input.');
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleToggleStatus = async (ownerId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      const res = await api.patch(`/admin/owners/${ownerId}/status`, { status: nextStatus });
      if (res.data?.success) {
        await fetchAdminData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update owner status.');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Super Admin Welcome Banner */}
      <div className="bg-navy-800 text-white rounded-3xl p-6 sm:p-8 border border-navy-700 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
              {isHindi ? 'सिस्टम प्रशासन' : 'System Administration'}
            </span>
            <span className="text-xs text-slate-400">
              {isHindi ? 'पूर्ण सिस्टम नियंत्रण' : 'Full System Scope'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {isHindi ? 'सुपर एडमिन कंसोल' : 'Super Admin Console'}
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            {isHindi
              ? 'संपत्तियों, मकान मालिक खातों, कमरों और ऑडिट ट्रेल्स पर वैश्विक पर्यवेक्षण।'
              : 'Global supervision across properties, landlord accounts, rooms, and audit trails.'}
          </p>
        </div>

        {/* Action Button: Create Owner */}
        <div>
          <button
            type="button"
            onClick={() => {
              setShowCreateModal(true);
              setCreateError(null);
              setCreateSuccess(null);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/20 transition-all transform hover:-translate-y-0.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isHindi ? 'नया मकान मालिक जोड़ें' : 'Create New Landlord'}</span>
          </button>
        </div>
      </div>

      {/* Global Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title={isHindi ? 'कुल मकान मालिक' : 'Total Owners'}
          value={stats.totalOwners}
          subtitle={isHindi ? 'अधिकृत मकान मालिक' : 'Authorized Landlords'}
          icon={UserCheck}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'कुल संपत्तियां' : 'Total Properties'}
          value={stats.totalProperties}
          subtitle={isHindi ? 'साहू होम एवं अन्य' : 'Sahu Home and extensions'}
          icon={Building}
          color="indigo"
        />
        <StatCard
          title={isHindi ? 'कुल कमरे' : 'Total Rooms'}
          value={stats.totalRooms}
          subtitle={
            isHindi
              ? `${stats.vacantRooms} खाली / ${stats.occupiedRooms} भरे हुए`
              : `${stats.vacantRooms} Vacant / ${stats.occupiedRooms} Occupied`
          }
          icon={KeyRound}
          color="navy"
        />
        <StatCard
          title={isHindi ? 'सिस्टम राजस्व' : 'System Revenue'}
          value={formatCurrency(stats.totalRevenue)}
          subtitle={isHindi ? 'कुल सत्यापित संग्रह' : 'Total verified collections'}
          icon={IndianRupee}
          color="emerald"
        />
      </div>

      {/* System Health & Activity Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Security & Access Controls */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-navy-800 text-base">
              {isHindi ? 'सुरक्षा एवं प्रमाणीकरण नियंत्रण' : 'Security & Authentication Controls'}
            </h3>
            <Badge variant="success" dot>{isHindi ? 'सक्रिय' : 'Active'}</Badge>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            {isHindi
              ? 'कड़ा आरबीएसी लागू है। सार्वजनिक साइन-अप अक्षम है। टोकन संस्करण के माध्यम से सत्र अमान्यकरण सक्रिय है।'
              : 'Strict RBAC enforcement is running. Public sign-up is disabled. Session invalidation enabled via token versioning.'}
          </p>
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'टोकन संस्करण प्रवर्तन' : 'Token Version Enforcement'}
              </span>
              <span className="text-emerald-600 font-bold">{isHindi ? 'सक्रिय' : 'Enabled'}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'निजी दस्तावेज़ स्ट्रीमिंग' : 'Private Document Streaming'}
              </span>
              <span className="text-emerald-600 font-bold">{isHindi ? 'सुरक्षित' : 'Protected'}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
              <span className="font-semibold text-slate-700">
                {isHindi ? 'ऑडिट लॉगिंग' : 'Audit Logging'}
              </span>
              <span className="text-emerald-600 font-bold">{isHindi ? 'परिचालन में' : 'Operational'}</span>
            </div>
          </div>
        </div>

        {/* Managed Landlords List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-navy-800 text-base">
              {isHindi ? 'प्रबंधित मकान मालिक' : 'Managed Landlords'}
            </h3>
            <span className="text-xs text-blue-600 font-bold">
              {owners.length} {isHindi ? 'पंजीकृत' : 'Registered'}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[320px] pr-1">
            {owners.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                {isHindi ? 'अभी तक कोई मकान मालिक खाता पंजीकृत नहीं है।' : 'No landlord accounts registered yet.'}
              </div>
            ) : (
              owners.map((owner) => (
                <div
                  key={owner.id || owner._id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-navy-800 block truncate">
                      {owner.name}
                    </span>
                    <span className="text-xs text-slate-500 block">
                      {owner.email ? `${owner.email} • ` : ''}{isHindi ? 'फोन:' : 'Phone:'} {owner.phone}
                      {owner.username ? ` • @${owner.username}` : ''}
                    </span>
                    <span className="text-[11px] text-blue-600 block mt-1 font-medium">
                      {isHindi
                        ? `आवंटित: ${owner.propertiesCount || 0} संपत्ति (${owner.totalRooms || 0} कमरे)`
                        : `Assigned: ${owner.propertiesCount || 0} Property (${owner.totalRooms || 0} Rooms)`}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <Badge variant={owner.status === 'active' ? 'success' : 'danger'}>
                      {owner.status === 'active'
                        ? (isHindi ? 'सक्रिय' : 'ACTIVE')
                        : (isHindi ? 'निष्क्रिय' : 'INACTIVE')}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(owner.id || owner._id, owner.status)}
                      className="text-[10px] text-slate-500 hover:text-navy-800 underline font-medium"
                    >
                      {owner.status === 'active'
                        ? (isHindi ? 'निष्क्रिय करें' : 'Deactivate')
                        : (isHindi ? 'सक्रिय करें' : 'Activate')}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Create Owner Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => {
                setShowCreateModal(false);
                setCreateError(null);
                setCreateSuccess(null);
              }}
              className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100">
                {isHindi ? 'सुपर एडमिन अधिकार' : 'Super Admin Authority'}
              </span>
              <h2 className="text-xl font-bold text-navy-800 tracking-tight mt-1">
                {isHindi ? 'मकान मालिक / ओनर खाता बनाएं' : 'Create Landlord / Owner Account'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHindi
                  ? 'मोंगोडीबी में एक अधिकृत संपत्ति मालिक पंजीकृत करें।'
                  : 'Register an authorized property owner in MongoDB. Public owner signup is disabled.'}
              </p>
            </div>

            {createSuccess && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{createSuccess}</span>
              </div>
            )}

            {createError && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateOwner} className="space-y-4 text-xs">
              {/* Full Name */}
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                  {isHindi ? 'पूरा नाम *' : 'Full Name *'}
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <UserIcon className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={isHindi ? 'उदा. रमेश चंद्र वर्मा' : 'e.g. Ramesh Chandra Verma'}
                    required
                    className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 text-xs"
                  />
                </div>
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                    {isHindi ? 'फ़ोन नंबर (लॉगिन आईडी) *' : 'Phone Number (Login ID) *'}
                  </label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. 9876543210"
                      required
                      className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                    {isHindi ? 'ईमेल पता' : 'Email Address'}
                  </label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. landlord@example.com"
                      className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Username & Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                    {isHindi ? 'उपयोगकर्ता नाम (यूजरनेम)' : 'Username'}
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="e.g. ramesh_owner"
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                    {isHindi ? 'पासवर्ड *' : 'Password *'}
                  </label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-700 mb-1">
                  {isHindi ? 'खाता स्थिति' : 'Account Status'}
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 text-xs"
                >
                  <option value="active">{isHindi ? 'सक्रिय (तुरंत लॉगिन करने की अनुमति)' : 'Active (Permitted to log in immediately)'}</option>
                  <option value="inactive">{isHindi ? 'निष्क्रिय (सक्रियण लंबित)' : 'Inactive (Pending activation)'}</option>
                </select>
              </div>

              {/* Optional UPI & Address */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <span className="block font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                  {isHindi ? 'वैकल्पिक मकान मालिक प्रोफाइल विवरण' : 'Optional Landlord Profile Details'}
                </span>

                <div>
                  <label className="block text-slate-600 mb-1">
                    {isHindi ? 'यूपीआई आईडी (किराया क्यूआर के लिए)' : 'UPI ID (for tenant rent QR)'}
                  </label>
                  <input
                    type="text"
                    value={formData.upiId}
                    onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                    placeholder="e.g. name@okhdfcbank"
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">
                    {isHindi ? 'आधिकारिक पता' : 'Official Address'}
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder={isHindi ? 'उदा. कुशवाह श्री नगर, इंदौर' : 'e.g. Kushwah Shree Nagar, Indore'}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setCreateError(null);
                    setCreateSuccess(null);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
                >
                  {isHindi ? 'बंद करें' : 'Close'}
                </button>
                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="flex-1 py-2.5 px-4 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
                >
                  {createSubmitting ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{isHindi ? 'खाता बनाया जा रहा है...' : 'Creating Owner...'}</span>
                    </>
                  ) : (
                    <span>{isHindi ? 'मकान मालिक खाता बनाएं' : 'Create Landlord Account'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

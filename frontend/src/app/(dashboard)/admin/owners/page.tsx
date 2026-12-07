'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  UserCheck,
  UserPlus,
  Search,
  Phone,
  Mail,
  Building,
  KeyRound,
  X,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Edit2,
  Trash2,
  AlertTriangle
} from 'lucide-react';

export default function AdminOwnersPage() {
  const { isHindi } = useLanguage();
  const [owners, setOwners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // Create Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    username: '',
    password: '',
    status: 'active',
    address: '',
    upiId: ''
  });

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState<any>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editErrorMsg, setEditErrorMsg] = useState('');
  const [editFormData, setEditFormData] = useState({
    name: '',
    phone: '',
    email: '',
    username: '',
    password: '',
    status: 'active',
    address: '',
    upiId: ''
  });

  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingOwner, setDeletingOwner] = useState<any>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteErrorMsg, setDeleteErrorMsg] = useState('');

  const fetchOwners = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/owners');
      if (res.data?.success) {
        setOwners(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load owners:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, []);

  const handleCreateOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setSubmitting(true);
      const res = await api.post('/admin/owners', formData);
      if (res.data?.success) {
        setToastMsg('Property Owner account created successfully!');
        setIsModalOpen(false);
        setFormData({
          name: '',
          phone: '',
          email: '',
          username: '',
          password: '',
          status: 'active',
          address: '',
          upiId: ''
        });
        fetchOwners();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to create owner');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEditModal = (owner: any) => {
    setEditingOwner(owner);
    setEditErrorMsg('');
    setEditFormData({
      name: owner.name || '',
      phone: owner.phone || '',
      email: owner.email || '',
      username: owner.username || '',
      password: '',
      status: owner.status || 'active',
      address: owner.ownerProfile?.address || '',
      upiId: owner.ownerProfile?.upiId || ''
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOwner) return;
    setEditErrorMsg('');
    try {
      setEditSubmitting(true);
      const ownerId = editingOwner.id || editingOwner._id;
      const payload: any = {
        name: editFormData.name,
        phone: editFormData.phone,
        email: editFormData.email,
        username: editFormData.username,
        status: editFormData.status,
        address: editFormData.address,
        upiId: editFormData.upiId
      };
      if (editFormData.password.trim()) {
        payload.password = editFormData.password.trim();
      }

      const res = await api.put(`/admin/owners/${ownerId}`, payload);
      if (res.data?.success) {
        setToastMsg(`Owner "${editFormData.name}" updated successfully!`);
        setIsEditModalOpen(false);
        setEditingOwner(null);
        fetchOwners();
      }
    } catch (err: any) {
      setEditErrorMsg(err.response?.data?.message || 'Failed to update owner');
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleOpenDeleteModal = (owner: any) => {
    setDeletingOwner(owner);
    setDeleteErrorMsg('');
    setIsDeleteModalOpen(true);
  };

  const handleDeleteOwnerPermanently = async () => {
    if (!deletingOwner) return;
    setDeleteErrorMsg('');
    try {
      setDeleteSubmitting(true);
      const ownerId = deletingOwner.id || deletingOwner._id;
      const res = await api.delete(`/admin/owners/${ownerId}`);
      if (res.data?.success) {
        setToastMsg(res.data.message || 'Landlord and all associated data permanently removed.');
        setIsDeleteModalOpen(false);
        setDeletingOwner(null);
        fetchOwners();
      }
    } catch (err: any) {
      setDeleteErrorMsg(err.response?.data?.message || 'Failed to delete landlord');
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const res = await api.patch(`/admin/owners/${id}/status`, { status });
      if (res.data?.success) {
        setToastMsg(`Owner status changed to ${status}`);
        fetchOwners();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Status update failed');
    }
  };

  const filtered = owners.filter((o) => {
    const q = search.toLowerCase();
    return (
      o.name?.toLowerCase().includes(q) ||
      o.phone?.toLowerCase().includes(q) ||
      o.email?.toLowerCase().includes(q) ||
      o.username?.toLowerCase().includes(q)
    );
  });

  const activeCount = owners.filter((o) => o.status === 'active').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'मकान मालिक निर्देशिका' : 'Property Landlords Directory'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'मकान मालिक खातों को अधिकृत करें, प्लेटफॉर्म सदस्यता प्रबंधित करें और किराये की संपत्तियों की निगरानी करें।'
              : 'Authorize landlord accounts, manage platform subscriptions, and oversee rental properties.'}
          </p>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>{isHindi ? 'नया मकान मालिक खाता बनाएं' : 'Create Landlord Account'}</span>
        </button>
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
          title={isHindi ? 'कुल मकान मालिक' : 'Total Landlords'}
          value={owners.length}
          icon={UserCheck}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'सक्रिय मकान मालिक' : 'Active Landlords'}
          value={activeCount}
          icon={CheckCircle2}
          color="emerald"
          subtitle={isHindi ? 'प्रबंधन के लिए अधिकृत' : 'Authorised to manage'}
        />
        <StatCard
          title={isHindi ? 'कुल संपत्तियां' : 'Total Properties'}
          value={owners.reduce((acc, o) => acc + (o.propertiesCount || 0), 0)}
          icon={Building}
          color="indigo"
          subtitle={isHindi ? 'मकान मालिकों के अधीन प्रबंधित' : 'Managed under landlords'}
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
                ? 'नाम, फोन, ईमेल, उपयोगकर्ता नाम द्वारा खोजें...'
                : 'Search landlord by name, phone, email, username...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Owners Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'मकान मालिक लोड हो रहे हैं...' : 'Loading landlords...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <UserCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई मकान मालिक नहीं मिला' : 'No landlords found'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'नया संपत्ति मालिक जोड़ने के लिए नया मकान मालिक खाता बनाएं पर क्लिक करें।'
                : 'Click Create Landlord Account to onboard a new property owner.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'मालिक का नाम' : 'Owner Name'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'संपर्क विवरण' : 'Contact Details'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'संपत्तियां' : 'Properties'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कमरे (भरे/कुल)' : 'Rooms (Occupied/Total)'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'यूपीआई वीपीए' : 'UPI VPA'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((owner) => (
                  <tr key={owner.id || owner._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-navy-800">{owner.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">@{owner.username || '—'}</div>
                    </td>
                    <td className="py-3.5 px-4 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{owner.phone}</span>
                      </div>
                      {owner.email && (
                        <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{owner.email}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-navy-800">{owner.propertiesCount || 0}</span>
                      <span className="text-slate-400 text-[10px] ml-1">
                        {isHindi ? 'संपत्तियां' : 'properties'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-emerald-600">{owner.occupiedRooms || 0}</span>
                      <span className="text-slate-400"> / {owner.totalRooms || 0}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {owner.ownerProfile?.upiId || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          owner.status === 'active'
                            ? 'success'
                            : owner.status === 'suspended'
                            ? 'danger'
                            : 'neutral'
                        }
                        size="sm"
                      >
                        {owner.status === 'active'
                          ? (isHindi ? 'सक्रिय' : 'active')
                          : owner.status === 'suspended'
                          ? (isHindi ? 'निलंबित' : 'suspended')
                          : (isHindi ? 'निष्क्रिय' : 'inactive')}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Edit Button */}
                        <button
                          onClick={() => handleOpenEditModal(owner)}
                          title={isHindi ? 'मकान मालिक प्रोफ़ाइल संपादित करें' : 'Edit Landlord Profile'}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors border border-slate-200 hover:border-blue-200"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Suspend / Activate Toggle */}
                        {owner.status === 'active' ? (
                          <button
                            onClick={() => handleStatusChange(owner.id || owner._id, 'suspended')}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors border border-amber-200/60"
                          >
                            {isHindi ? 'निलंबित करें' : 'Suspend'}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(owner.id || owner._id, 'active')}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors border border-emerald-200/60"
                          >
                            {isHindi ? 'सक्रिय करें' : 'Activate'}
                          </button>
                        )}

                        {/* Delete Permanently Button */}
                        <button
                          onClick={() => handleOpenDeleteModal(owner)}
                          title={isHindi ? 'मकान मालिक को स्थायी रूप से हटाएं' : 'Permanently Delete Landlord'}
                          className="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors border border-rose-200 hover:border-rose-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Landlord Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-navy-800">
                {isHindi ? 'मकान मालिक खाता बनाएं' : 'Create Property Owner Account'}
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

            <form onSubmit={handleCreateOwner} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'पूरा कानूनी नाम *' : 'Full Legal Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isHindi ? 'उदा. रमेश साहू' : 'e.g. Ramesh Sahu'}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'मोबाइल नंबर (लॉगिन आईडी) *' : 'Mobile Number (Login ID) *'}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder={isHindi ? '10-अंकीय मोबाइल' : '10-digit mobile'}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'ईमेल पता' : 'Email Address'}
                  </label>
                  <input
                    type="email"
                    placeholder="owner@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'उपयोगकर्ता नाम (यूजरनेम)' : 'Username'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. sahu_owner"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'पासवर्ड *' : 'Initial Password *'}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder={isHindi ? 'कम से कम 6 अक्षर' : 'Min 6 characters'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'खाता स्थिति' : 'Account Status'}
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="active">{isHindi ? 'सक्रिय' : 'Active'}</option>
                    <option value="inactive">{isHindi ? 'निष्क्रिय' : 'Inactive'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'मकान मालिक यूपीआई आईडी (VPA)' : 'Landlord UPI ID (VPA)'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. sahu@oksbi"
                  value={formData.upiId}
                  onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'मालिक का पता' : 'Owner Address'}
                </label>
                <input
                  type="text"
                  placeholder={isHindi ? 'गली, शहर, राज्य' : 'Street, City, State'}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
                    ? (isHindi ? 'बनाया जा रहा है...' : 'Creating...')
                    : (isHindi ? 'खाता बनाएं' : 'Create Account')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Landlord Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-navy-800">
                  {isHindi ? 'मकान मालिक खाता संपादित करें' : 'Edit Landlord Account'}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isHindi ? 'मालिक प्रोफ़ाइल, लॉगिन विवरण और खाता स्थिति संशोधित करें' : 'Modify owner profile, login details, and account status'}
                </p>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingOwner(null);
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

            <form onSubmit={handleUpdateOwner} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'पूरा कानूनी नाम *' : 'Full Legal Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isHindi ? 'उदा. रमेश साहू' : 'e.g. Ramesh Sahu'}
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'मोबाइल नंबर (लॉगिन आईडी) *' : 'Mobile Number (Login ID) *'}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder={isHindi ? '10-अंकीय मोबाइल' : '10-digit mobile'}
                    value={editFormData.phone}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'ईमेल पता' : 'Email Address'}
                  </label>
                  <input
                    type="email"
                    placeholder="owner@example.com"
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'उपयोगकर्ता नाम (यूजरनेम)' : 'Username'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. sahu_owner"
                    value={editFormData.username}
                    onChange={(e) => setEditFormData({ ...editFormData, username: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'नया पासवर्ड' : 'New Password'}{' '}
                    <span className="font-normal text-slate-400">
                      ({isHindi ? 'वैकल्पिक' : 'Optional'})
                    </span>
                  </label>
                  <input
                    type="password"
                    placeholder={isHindi ? 'वर्तमान रखने के लिए खाली छोड़ें' : 'Leave blank to keep current'}
                    value={editFormData.password}
                    onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'खाता स्थिति' : 'Account Status'}
                  </label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="active">{isHindi ? 'सक्रिय' : 'Active'}</option>
                    <option value="suspended">{isHindi ? 'निलंबित' : 'Suspended'}</option>
                    <option value="inactive">{isHindi ? 'निष्क्रिय' : 'Inactive'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'मकान मालिक यूपीआई आईडी (VPA)' : 'Landlord UPI ID (VPA)'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. sahu@oksbi"
                  value={editFormData.upiId}
                  onChange={(e) => setEditFormData({ ...editFormData, upiId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'मालिक का पता' : 'Owner Address'}
                </label>
                <input
                  type="text"
                  placeholder={isHindi ? 'गली, शहर, राज्य' : 'Street, City, State'}
                  value={editFormData.address}
                  onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingOwner(null);
                  }}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50"
                >
                  {editSubmitting
                    ? (isHindi ? 'सहेजा जा रहा है...' : 'Saving Changes...')
                    : (isHindi ? 'बदलाव सहेजें' : 'Save Changes')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Permanently Delete Confirmation Modal */}
      {isDeleteModalOpen && deletingOwner && (
        <div className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-100 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-3 bg-rose-100 rounded-2xl text-rose-600 flex-shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-navy-900">
                  {isHindi ? 'मकान मालिक को स्थायी रूप से हटाएं?' : 'Permanently Remove Landlord?'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {isHindi ? 'आप स्थायी रूप से हटाने जा रहे हैं ' : 'You are about to permanently delete '}
                  <strong className="text-slate-800 font-semibold">{deletingOwner.name}</strong> (@{deletingOwner.username || deletingOwner.phone}).
                </p>
              </div>
              <button
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeletingOwner(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-800 text-xs space-y-2">
              <p className="font-bold flex items-center gap-1.5 text-rose-900">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {isHindi
                  ? 'यह कार्रवाई अपरिवर्तनीय है और निम्नलिखित को स्थायी रूप से मिटा देगी:'
                  : 'This action is irreversible and will permanently wipe:'}
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-rose-700 ml-1">
                <li>
                  {isHindi
                    ? `सभी ${deletingOwner.propertiesCount || 0} सूचीबद्ध संपत्तियां और ${deletingOwner.totalRooms || 0} कमरे`
                    : `All ${deletingOwner.propertiesCount || 0} listed properties & ${deletingOwner.totalRooms || 0} rooms`}
                </li>
                <li>
                  {isHindi
                    ? 'सभी किरायेदार प्रोफाइल और किरायेदार लॉगिन उपयोगकर्ता खाते'
                    : 'All tenant profiles & tenant login user accounts'}
                </li>
                <li>
                  {isHindi
                    ? 'सभी किराया बिल, बिजली बिल, रसीदें और भुगतान'
                    : 'All rent bills, electricity bills, receipts & payments'}
                </li>
                <li>
                  {isHindi
                    ? 'सभी अपलोड किए गए दस्तावेज़, शिकायतें और रखरखाव टिकट'
                    : 'All uploaded documents, complaints & maintenance tickets'}
                </li>
              </ul>
            </div>

            {deleteErrorMsg && (
              <div className="p-3 rounded-xl bg-rose-100 text-rose-800 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{deleteErrorMsg}</span>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleteSubmitting}
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeletingOwner(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                {isHindi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={deleteSubmitting}
                onClick={handleDeleteOwnerPermanently}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition-all disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>
                  {deleteSubmitting
                    ? (isHindi ? 'सब कुछ हटाया जा रहा है...' : 'Deleting Everything...')
                    : (isHindi ? 'स्थायी रूप से हटाएं' : 'Delete Permanently')}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import api from '../../../../lib/api';
import { formatCurrency, formatDate } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { StatCard } from '../../../../components/ui/StatCard';
import {
  Users,
  UserPlus,
  Search,
  KeyRound,
  Phone,
  Mail,
  Calendar,
  X,
  AlertCircle,
  DoorOpen,
  CheckCircle2,
  UserX,
  Building,
  Plus,
  Bell,
  CreditCard
} from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';

export default function OwnerTenantsPage() {
  const { isHindi } = useLanguage();
  const searchParams = useSearchParams();
  const [tenants, setTenants] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form
  const [formData, setFormData] = useState({
    fullName: '',
    mobileNumber: '',
    email: '',
    password: '',
    propertyId: '',
    roomId: '',
    monthlyRent: '',
    securityDeposit: '',
    joiningDate: new Date().toISOString().split('T')[0],
    initialMeterReading: 0,
    permanentAddress: '',
    emergencyContactName: '',
    emergencyContactPhone: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tenantsRes, roomsRes, propsRes] = await Promise.all([
        api.get('/tenants').catch((err) => {
          console.error('Failed to load tenants:', err);
          return { data: { success: false, data: [] } };
        }),
        api.get('/rooms').catch((err) => {
          console.error('Failed to load rooms:', err);
          return { data: { success: false, data: [] } };
        }),
        api.get('/properties').catch((err) => {
          console.error('Failed to load properties:', err);
          return { data: { success: false, data: [] } };
        })
      ]);

      const fetchedProps = propsRes.data?.success ? (propsRes.data.data || []) : [];
      const fetchedRooms = roomsRes.data?.success ? (roomsRes.data.data || []) : [];
      const fetchedTenants = tenantsRes.data?.success ? (tenantsRes.data.data || []) : [];

      setTenants(fetchedTenants);
      setRooms(fetchedRooms);
      setProperties(fetchedProps);

      if (fetchedProps.length > 0) {
        setFormData((prev) => {
          const currentValid = fetchedProps.some((p: any) => p._id === prev.propertyId);
          return {
            ...prev,
            propertyId: currentValid ? prev.propertyId : fetchedProps[0]._id
          };
        });
      }
    } catch (err: any) {
      console.error('Failed to load tenants management data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    if (searchParams?.get('action') === 'new') {
      setIsModalOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (properties.length > 0) {
      setFormData((prev) => {
        if (!prev.propertyId || !properties.some((p) => p._id === prev.propertyId)) {
          return { ...prev, propertyId: properties[0]._id };
        }
        return prev;
      });
    }
  }, [properties]);

  const vacantRooms = rooms.filter((r) => {
    if (r.status !== 'vacant') return false;
    if (!formData.propertyId) return true;
    const rPropId = r.propertyId?._id ? String(r.propertyId._id) : String(r.propertyId || '');
    return rPropId === String(formData.propertyId);
  });

  const handlePropertyChange = (newPropertyId: string) => {
    setFormData((prev) => ({
      ...prev,
      propertyId: newPropertyId,
      roomId: '',
      monthlyRent: '',
      securityDeposit: '',
      initialMeterReading: 0
    }));
  };

  const handleRoomSelect = (roomId: string) => {
    const selected = rooms.find((r) => r._id === roomId);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        roomId,
        monthlyRent: String(selected.monthlyRent || ''),
        securityDeposit: String(selected.securityDeposit || selected.monthlyRent || ''),
        initialMeterReading: selected.currentMeterReading ?? selected.initialMeterReading ?? 0
      }));
    } else {
      setFormData((prev) => ({ ...prev, roomId }));
    }
  };

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.propertyId) {
      setErrorMsg('Please select a valid property.');
      return;
    }
    if (!formData.roomId) {
      setErrorMsg('Please select a vacant room to allot.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        monthlyRent: Number(formData.monthlyRent),
        securityDeposit: Number(formData.securityDeposit || 0),
        initialMeterReading: Number(formData.initialMeterReading || 0),
        emergencyContactName: formData.emergencyContactName,
        emergencyContactPhone: formData.emergencyContactPhone,
        emergencyContact: {
          name: formData.emergencyContactName,
          phone: formData.emergencyContactPhone
        }
      };

      const res = await api.post('/tenants', payload);
      if (res.data?.success) {
        setSuccessMsg(`Tenant ${formData.fullName} onboarded successfully! They can log in with mobile ${formData.mobileNumber}.`);
        setIsModalOpen(false);
        setFormData({
          fullName: '',
          mobileNumber: '',
          email: '',
          password: '',
          propertyId: properties[0]?._id || '',
          roomId: '',
          monthlyRent: '',
          securityDeposit: '',
          joiningDate: new Date().toISOString().split('T')[0],
          initialMeterReading: 0,
          permanentAddress: '',
          emergencyContactName: '',
          emergencyContactPhone: ''
        });
        fetchData();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to onboard tenant');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVacateTenant = async (tenantId: string, tenantName: string) => {
    if (!confirm(`Are you sure you want to mark tenancy for ${tenantName} as vacated? This will free the room.`)) {
      return;
    }
    try {
      const res = await api.post(`/tenants/${tenantId}/vacate`, {});
      if (res.data?.success) {
        setSuccessMsg(`${tenantName} tenancy closed. Room is now vacant.`);
        fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to vacate tenant');
    }
  };

  const filteredTenants = tenants.filter((t) => {
    const query = search.toLowerCase();
    return (
      t.fullName?.toLowerCase().includes(query) ||
      t.mobileNumber?.toLowerCase().includes(query) ||
      t.roomId?.roomNumber?.toLowerCase().includes(query)
    );
  });

  const activeTenants = tenants.filter((t) => (t.occupancyStatus || t.status) === 'active').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'किराएदार निर्देशिका' : 'Tenants Directory'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'किराएदार प्रोफाइल, कमरा आवंटन, अनुबंध और संपर्क विवरण प्रबंधित करें।'
              : 'Manage your tenant profiles, room allocations, agreements, and contact details.'}
          </p>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            if (properties.length > 0 && !formData.propertyId) {
              setFormData((prev) => ({ ...prev, propertyId: properties[0]._id }));
            }
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>{isHindi ? '+ नया किराएदार जोड़ें' : 'Onboard New Tenant'}</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title={isHindi ? 'कुल किराएदार' : 'Total Tenants'}
          value={tenants.length}
          icon={Users}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'सक्रिय निवासी' : 'Active Occupants'}
          value={activeTenants}
          icon={Users}
          color="emerald"
          subtitle={isHindi ? 'वर्तमान में रह रहे हैं' : 'Currently residing'}
        />
        <StatCard
          title={isHindi ? 'खाली कमरे तैयार' : 'Vacant Rooms Ready'}
          value={rooms.filter((r) => r.status === 'vacant').length}
          icon={DoorOpen}
          color="amber"
          subtitle={isHindi ? 'आवंटन हेतु उपलब्ध' : 'Ready for allotment'}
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
                ? 'किराएदार का नाम, मोबाइल या कमरा खोजें...'
                : 'Search by tenant name, mobile, or room...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Tenants Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">
            {isHindi ? 'किराएदार लोड हो रहे हैं...' : 'Loading tenants...'}
          </div>
        ) : filteredTenants.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              {isHindi ? 'कोई किराएदार नहीं मिला' : 'No tenants found'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHindi
                ? 'निवासी पंजीकृत करने के लिए नया किराएदार जोड़ें पर क्लिक करें।'
                : 'Click Onboard New Tenant to register a resident.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">{isHindi ? 'किराएदार का नाम' : 'Tenant Name'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'कमरा और संपत्ति' : 'Room & Property'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'संपर्क विवरण' : 'Contact'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'मासिक किराया' : 'Monthly Rent'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'शुरुआती तिथि' : 'Joining Date'}</th>
                  <th className="py-3.5 px-4">{isHindi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3.5 px-4 text-right">{isHindi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTenants.map((tenant) => {
                  const status = tenant.occupancyStatus || tenant.status || 'active';
                  const isActive = status === 'active';

                  return (
                    <tr key={tenant._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-navy-800">{tenant.fullName}</div>
                        <div className="text-[10px] text-slate-400">{tenant.userId?.email || 'No email'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                          Room {tenant.roomId?.roomNumber || 'N/A'}
                        </span>
                        <p className="text-[11px] text-slate-500 mt-0.5">{tenant.propertyId?.name || '—'}</p>
                      </td>
                      <td className="py-3.5 px-4 space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{tenant.mobileNumber}</span>
                        </div>
                        {(tenant.emergencyContact?.name || tenant.emergencyContact?.phone) && (
                          <div className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200/60 rounded-md px-1.5 py-0.5 inline-flex items-center gap-1">
                            <span className="font-bold text-amber-900">SOS:</span>
                            <span>{tenant.emergencyContact?.name ? `${tenant.emergencyContact.name}` : ''}</span>
                            {tenant.emergencyContact?.phone && (
                              <span className="font-mono text-slate-500">({tenant.emergencyContact.phone})</span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-navy-800">
                        {formatCurrency(tenant.monthlyRent)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {formatDate(tenant.joiningDate)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={isActive ? 'success' : 'neutral'} size="sm">
                          {isActive ? (isHindi ? 'सक्रिय (Active)' : 'Active') : (isHindi ? 'रिक्त (Vacated)' : 'Vacated')}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isActive ? (
                            <>
                              <Link
                                href="/owner/notifications"
                                className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors border border-slate-200 hover:border-blue-200"
                                title={isHindi ? 'सीधे सूचना भेजें' : 'Send Direct Notice'}
                              >
                                <Bell className="w-3.5 h-3.5" />
                              </Link>

                              <Link
                                href="/owner/rent"
                                className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors border border-slate-200 hover:border-emerald-200"
                                title={isHindi ? 'किराया और बिल देखें' : 'View Rent Bills'}
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                              </Link>

                              <button
                                onClick={() => handleVacateTenant(tenant._id, tenant.fullName)}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors border border-rose-200/60"
                                title={isHindi ? 'कमरा खाली करें' : 'Mark tenancy as vacated'}
                              >
                                {isHindi ? 'कमरा खाली करें' : 'Mark Vacated'}
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] text-slate-400 font-medium">
                              {isHindi ? 'कमरा खाली हो चुका है' : 'Vacated'}
                            </span>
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

      {/* Onboard Tenant Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-navy-800">
                  {isHindi ? 'नया किराएदार जोड़ें और कमरा आवंटित करें' : 'Onboard Tenant & Allot Room'}
                </h2>
                <p className="text-[11px] text-slate-400">
                  {isHindi
                    ? 'उपयोगकर्ता क्रेडेंशियल बनाता है और चयनित कमरा आवंटित करता है।'
                    : 'Creates user credentials and allots selected room.'}
                </p>
              </div>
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

            <form onSubmit={handleCreateTenant} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'पूरा नाम *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isHindi ? 'उदा. राहुल शर्मा' : 'e.g. Rahul Sharma'}
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'मोबाइल नंबर (लॉगिन ID) *' : 'Mobile Number (Login ID) *'}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder={isHindi ? '10 अंकों का मोबाइल नंबर' : '10-digit mobile number'}
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'ईमेल (वैकल्पिक)' : 'Email (Optional)'}
                  </label>
                  <input
                    type="email"
                    placeholder="rahul@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'प्रारंभिक पासवर्ड *' : 'Initial Password *'}
                  </label>
                  <input
                    type="password"
                    required
                    placeholder={isHindi ? 'न्यूनतम 6 अक्षर' : 'Min 6 characters'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* Property & Room Allotment Section */}
              {properties.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
                  <span>
                    {isHindi
                      ? 'कोई संपत्ति नहीं मिली। कृपया पहले एक संपत्ति बनाएं।'
                      : 'No property found under your account. Please create a property first.'}
                  </span>
                  <Link
                    href="/owner/properties"
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors shadow-xs"
                  >
                    {isHindi ? '+ संपत्ति जोड़ें' : '+ Add Property'}
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      {isHindi ? 'संपत्ति (Property) *' : 'Property *'}
                    </label>
                    <select
                      required
                      value={formData.propertyId}
                      onChange={(e) => handlePropertyChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium"
                    >
                      <option value="">{isHindi ? '-- संपत्ति चुनें --' : '-- Choose Property --'}</option>
                      {properties.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} {p.address?.city ? `(${p.address.city})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      {isHindi ? 'आवंटित करने हेतु कमरा *' : 'Room to Allot *'}
                    </label>
                    <select
                      required
                      value={formData.roomId}
                      onChange={(e) => handleRoomSelect(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium"
                    >
                      <option value="">
                        {vacantRooms.length > 0
                          ? isHindi
                            ? `-- खाली कमरा चुनें (${vacantRooms.length} उपलब्ध) --`
                            : `-- Choose Vacant Room (${vacantRooms.length} available) --`
                          : isHindi
                          ? '-- कोई खाली कमरा उपलब्ध नहीं --'
                          : '-- No Vacant Rooms Available --'}
                      </option>
                      {vacantRooms.map((r) => (
                        <option key={r._id} value={r._id}>
                          {isHindi ? 'कमरा' : 'Room'} {r.roomNumber} ({r.roomType || 'Single'} • ₹{r.monthlyRent}/{isHindi ? 'माह' : 'mo'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {properties.length > 0 && vacantRooms.length === 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
                  <span>
                    {isHindi
                      ? 'इस संपत्ति में कोई खाली कमरा उपलब्ध नहीं है।'
                      : 'No vacant rooms available in this property.'}
                  </span>
                  <Link
                    href="/owner/rooms"
                    className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-bold hover:bg-amber-700 transition-colors shadow-xs"
                  >
                    {isHindi ? '+ कमरा जोड़ें / खाली करें' : '+ Add / Free Room'}
                  </Link>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'मासिक किराया (₹) *' : 'Monthly Rent (₹) *'}
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.monthlyRent}
                    onChange={(e) => setFormData({ ...formData, monthlyRent: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'सुरक्षा जमा (₹)' : 'Security Deposit (₹)'}
                  </label>
                  <input
                    type="number"
                    value={formData.securityDeposit}
                    onChange={(e) => setFormData({ ...formData, securityDeposit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'शुरुआती मीटर यूनिट' : 'Initial Meter Unit'}
                  </label>
                  <input
                    type="number"
                    value={formData.initialMeterReading}
                    onChange={(e) => setFormData({ ...formData, initialMeterReading: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'स्थायी निवास का पता' : 'Permanent Home Address'}
                </label>
                <input
                  type="text"
                  placeholder={isHindi ? 'ग्राम/शहर, जिला, राज्य, पिन' : 'Village/City, District, State, PIN'}
                  value={formData.permanentAddress}
                  onChange={(e) => setFormData({ ...formData, permanentAddress: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'आपातकालीन संपर्क व्यक्ति' : 'Emergency Contact Person'}
                  </label>
                  <input
                    type="text"
                    placeholder={isHindi ? 'उदा. सुरेश शर्मा (पिताजी)' : 'e.g. Suresh Sharma (Father)'}
                    value={formData.emergencyContactName}
                    onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {isHindi ? 'आपातकालीन फोन नं.' : 'Emergency Phone No'}
                  </label>
                  <input
                    type="tel"
                    placeholder={isHindi ? '10 अंकों का फोन नंबर' : '10-digit emergency phone number'}
                    value={formData.emergencyContactPhone}
                    onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting || !formData.propertyId || !formData.roomId}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50"
                >
                  {submitting
                    ? (isHindi ? 'पंजीकरण हो रहा है...' : 'Onboarding...')
                    : (isHindi ? 'कमरा आवंटित करें' : 'Complete Allotment')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

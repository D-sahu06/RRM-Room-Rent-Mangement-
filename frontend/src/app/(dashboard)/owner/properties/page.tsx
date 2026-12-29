'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../../../lib/api';
import { Badge } from '../../../../components/ui/Badge';
import { formatCurrency } from '../../../../lib/utils';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Building,
  Plus,
  MapPin,
  KeyRound,
  DoorOpen,
  DoorClosed,
  IndianRupee,
  Phone,
  Layers,
  Edit2,
  Trash2,
  X,
  Check,
  AlertCircle,
  ExternalLink,
  Sparkles
} from 'lucide-react';

export default function OwnerPropertiesPage() {
  const { isHindi } = useLanguage();
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<any | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const defaultFormData = {
    name: '',
    propertyType: 'house',
    address: {
      building: '',
      locality: '',
      city: 'Indore',
      state: 'Madhya Pradesh',
      pinCode: '452015'
    },
    description: '',
    totalFloors: 1,
    amenities: ['24/7 Water Supply', 'High-Speed Wi-Fi', 'CCTV Security'],
    ownerDisplayName: '',
    ownerContact: '',
    coverImage: ''
  };

  const [formData, setFormData] = useState(defaultFormData);

  const availableAmenities = [
    '24/7 Water Supply',
    'High-Speed Wi-Fi',
    'CCTV Security',
    'Dedicated Parking',
    'RO Drinking Water',
    'Geyser',
    'Power Backup',
    'Daily Cleaning',
    'Washing Machine',
    'Fire Extinguisher'
  ];

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const res = await api.get('/properties');
      if (res.data?.success) {
        setProperties(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load properties:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const openAddModal = () => {
    setEditingProperty(null);
    setFormData(defaultFormData);
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const openEditModal = (property: any) => {
    setEditingProperty(property);
    setFormData({
      name: property.name || '',
      propertyType: property.propertyType || 'house',
      address: {
        building: property.address?.building || '',
        locality: property.address?.locality || '',
        city: property.address?.city || 'Indore',
        state: property.address?.state || 'Madhya Pradesh',
        pinCode: property.address?.pinCode || '452015'
      },
      description: property.description || '',
      totalFloors: property.totalFloors || 1,
      amenities: property.amenities || [],
      ownerDisplayName: property.ownerDisplayName || '',
      ownerContact: property.ownerContact || '',
      coverImage: property.coverImage || ''
    });
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const toggleAmenity = (amenity: string) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity]
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.name.trim()) {
      setFormError(isHindi ? 'संपत्ति का नाम आवश्यक है' : 'Property Name is required');
      return;
    }
    if (!formData.address.building.trim() || !formData.address.locality.trim()) {
      setFormError(
        isHindi
          ? 'भवन का पता और इलाका आवश्यक हैं'
          : 'Building Address and Locality are required'
      );
      return;
    }

    try {
      setIsSubmitting(true);
      if (editingProperty) {
        await api.put(`/properties/${editingProperty._id}`, formData);
      } else {
        await api.post('/properties', formData);
      }
      setIsAddModalOpen(false);
      await fetchProperties();
    } catch (err: any) {
      setFormError(
        err.response?.data?.message ||
          (isHindi ? 'संपत्ति सहेजने में विफल' : 'Failed to save property. Please check input values.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
              {isHindi ? 'संपत्ति पोर्टफोलियो' : 'Property Portfolio'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? 'मेरी संपत्तियां' : 'My Properties'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isHindi
              ? 'अपनी किराये की इमारतों, कमरों और सुविधाओं को जोड़ें व प्रबंधित करें।'
              : 'Manage your rental buildings, track room occupancy, and configure amenities.'}
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all transform hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          <span>{isHindi ? '+ नई संपत्ति जोड़ें' : ' Add New Property'}</span>
        </button>
      </div>

      {/* Properties List */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500">
            {isHindi ? 'संपत्तियां लोड हो रही हैं...' : 'Loading your properties...'}
          </p>
        </div>
      ) : properties.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300">
          <Building className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-navy-800">
            {isHindi ? 'अभी कोई संपत्ति नहीं जोड़ी गई है' : 'No properties added yet'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
            {isHindi
              ? 'कमरे जोड़ने और किराएदारों को आवंटित करने के लिए अपनी पहली संपत्ति बनाएं।'
              : 'Create your first rental property (e.g. Sahu Home) to start adding rooms and assigning tenants.'}
          </p>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>{isHindi ? 'संपत्ति बनाएं' : 'Create Property'}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {properties.map((property) => {
            const stats = property.stats || {};
            const totalRooms = stats.totalRooms ?? 0;
            const occupiedRooms = stats.occupiedRooms ?? 0;
            const vacantRooms = stats.vacantRooms ?? 0;
            const expectedRent = stats.expectedRent ?? 0;

            return (
              <div
                key={property._id}
                className="w-full max-w-sm bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  {/* Property Cover / Header Banner */}
                  <div className="relative h-36 bg-slate-100 overflow-hidden">
                    {property.coverImage ? (
                      <img
                        src={property.coverImage}
                        alt={property.name}
                        className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-navy-800 to-navy-900 text-white">
                        <Building className="w-12 h-12 text-slate-600" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/90 text-navy-800 backdrop-blur-md shadow-sm uppercase tracking-wider">
                        {property.propertyType}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <button
                        onClick={() => openEditModal(property)}
                        className="p-1.5 rounded-xl bg-white/90 text-slate-700 hover:text-blue-600 backdrop-blur-md shadow-sm transition-colors"
                        title={isHindi ? 'संपत्ति संपादित करें' : 'Edit Property'}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Property Information Body */}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h2 className="text-lg font-bold text-navy-800 leading-tight">{property.name}</h2>
                      <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 flex-shrink-0">
                        <Layers className="w-3 h-3" /> {property.totalFloors || 1}{' '}
                        {isHindi ? 'मंजिल' : 'Floor(s)'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 flex items-start gap-1.5 mb-2.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                      <span>
                        {property.address?.building}, {property.address?.locality},{' '}
                        {property.address?.city}, {property.address?.state} - {property.address?.pinCode}
                      </span>
                    </p>

                    {property.description && (
                      <p className="text-[11px] text-slate-600 line-clamp-2 mb-2.5 leading-snug bg-slate-50 px-2.5 py-2 rounded-xl border border-slate-100">
                        {property.description}
                      </p>
                    )}

                    {/* Room Stats Grid */}
                    <div className="grid grid-cols-4 gap-1.5 text-center p-2 rounded-xl bg-slate-50 border border-slate-100 mb-2.5">
                      <div>
                        <span className="text-[9px] text-slate-400 font-bold uppercase block">
                          {isHindi ? 'कमरे' : 'Rooms'}
                        </span>
                        <span className="text-sm font-semibold text-navy-800">{totalRooms}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-blue-600 font-bold uppercase block">
                          {isHindi ? 'भरा हुआ' : 'Occupied'}
                        </span>
                        <span className="text-sm font-semibold text-blue-600">{occupiedRooms}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-emerald-600 font-bold uppercase block">
                          {isHindi ? 'खाली' : 'Vacant'}
                        </span>
                        <span className="text-sm font-semibold text-emerald-600">{vacantRooms}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 font-bold uppercase block">
                          {isHindi ? 'किराया/माह' : 'Rent/Mo'}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-800 truncate block mt-0.5">
                          {formatCurrency(expectedRent)}
                        </span>
                      </div>
                    </div>

                    {/* Amenities Tags */}
                    {property.amenities && property.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {property.amenities.slice(0, 4).map((a: string) => (
                          <span
                            key={a}
                            className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                          >
                            {a}
                          </span>
                        ))}
                        {property.amenities.length > 4 && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-400">
                            +{property.amenities.length - 4} {isHindi ? 'अन्य' : 'more'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="px-4 py-2.5 bg-slate-50/70 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-500">
                    <span className="font-bold text-slate-700">
                      {property.ownerDisplayName || (isHindi ? 'मालिक' : 'Owner')}:
                    </span>{' '}
                    <span>{property.ownerContact || 'N/A'}</span>
                  </div>
                  <Link
                    href={`/owner/properties/${property._id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                  >
                    <span>{isHindi ? 'संपत्ति विवरण और कमरे देखें' : 'View Property Details & Rooms'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>

      {/* Add / Edit Property Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white p-6 border-b border-slate-100 flex items-center justify-between z-10">
              <div>
                <h3 className="text-lg font-bold text-navy-800">
                  {editingProperty
                    ? (isHindi ? 'संपत्ति विवरण संपादित करें' : 'Edit Property Details')
                    : (isHindi ? 'नई किराये की संपत्ति जोड़ें' : 'Add New Rental Property')}
                </h3>
                <p className="text-xs text-slate-400">
                  {editingProperty
                    ? `${editingProperty.name} ${isHindi ? 'अपडेट हो रहा है' : 'Updating'}`
                    : (isHindi
                        ? 'कमरों और किराएदारों को व्यवस्थित करने के लिए नई संपत्ति बनाएं'
                        : 'Create a new property to group rooms and tenants')}
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {formError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    {isHindi ? 'संपत्ति का नाम *' : 'Property Name *'}
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Sahu Home"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    {isHindi ? 'संपत्ति प्रकार' : 'Property Type'}
                  </label>
                  <select
                    value={formData.propertyType}
                    onChange={(e) => setFormData({ ...formData, propertyType: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800"
                  >
                    <option value="house">{isHindi ? 'मकान / स्वतंत्र विला' : 'House / Independent Villa'}</option>
                    <option value="apartment">{isHindi ? 'अपार्टमेंट' : 'Apartment'}</option>
                    <option value="building">{isHindi ? 'किराये की इमारत / बिल्डिंग' : 'Commercial / Rental Building'}</option>
                    <option value="hostel">{isHindi ? 'होस्टल / पीजी' : 'Hostel / PG'}</option>
                    <option value="other">{isHindi ? 'अन्य' : 'Other'}</option>
                  </select>
                </div>
              </div>

              {/* Address Fields */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  {isHindi ? 'स्थान एवं पता' : 'Location & Address'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={formData.address.building}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        address: { ...formData.address, building: e.target.value }
                      })
                    }
                    placeholder={isHindi ? 'भवन / प्लॉट नं. (उदा. साहू विला)' : 'Building / Plot No. (e.g. Sahu Villa, Plot 42)'}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                    required
                  />
                  <input
                    type="text"
                    value={formData.address.locality}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        address: { ...formData.address, locality: e.target.value }
                      })
                    }
                    placeholder={isHindi ? 'इलाका / क्षेत्र (उदा. कुशवाह नगर)' : 'Locality / Area (e.g. Kushwah Nagar)'}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                    required
                  />
                  <input
                    type="text"
                    value={formData.address.city}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        address: { ...formData.address, city: e.target.value }
                      })
                    }
                    placeholder={isHindi ? 'शहर (उदा. इंदौर)' : 'City (e.g. Indore)'}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                    required
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={formData.address.state}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          address: { ...formData.address, state: e.target.value }
                        })
                      }
                      placeholder={isHindi ? 'राज्य' : 'State'}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                      required
                    />
                    <input
                      type="text"
                      value={formData.address.pinCode}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          address: { ...formData.address, pinCode: e.target.value }
                        })
                      }
                      placeholder={isHindi ? 'पिन कोड' : 'PIN Code'}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Floors & Cover Image */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    {isHindi ? 'कुल मंजिलें' : 'Total Floors'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={formData.totalFloors}
                    onChange={(e) => setFormData({ ...formData, totalFloors: parseInt(e.target.value) || 1 })}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    {isHindi ? 'कवर फोटो लिंक' : 'Cover Photo URL'}
                  </label>
                  <input
                    type="url"
                    value={formData.coverImage}
                    onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>
              </div>

              {/* Owner Display Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    {isHindi ? 'मालिक का नाम' : 'Owner Display Name'}
                  </label>
                  <input
                    type="text"
                    value={formData.ownerDisplayName}
                    onChange={(e) => setFormData({ ...formData, ownerDisplayName: e.target.value })}
                    placeholder="e.g. Shivcharan Sahu"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    {isHindi ? 'मालिक का संपर्क नंबर' : 'Owner Contact Number'}
                  </label>
                  <input
                    type="text"
                    value={formData.ownerContact}
                    onChange={(e) => setFormData({ ...formData, ownerContact: e.target.value })}
                    placeholder="+91 9876543211"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  {isHindi ? 'संपत्ति विवरण' : 'Property Description'}
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={
                    isHindi
                      ? 'भवन की जानकारी, आवासीय वातावरण, नियम आदि...'
                      : 'Overview of the building, quiet residential surroundings, rules...'
                  }
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
              </div>

              {/* Amenities Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  {isHindi ? 'उपलब्ध सुविधाएं' : 'Building Amenities'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {availableAmenities.map((amenity) => {
                    const isSelected = formData.amenities.includes(amenity);
                    return (
                      <button
                        type="button"
                        key={amenity}
                        onClick={() => toggleAmenity(amenity)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium text-left flex items-center justify-between border transition-all ${
                          isSelected
                            ? 'bg-blue-50 border-blue-300 text-blue-700 font-semibold'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <span className="truncate">{amenity}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 flex-shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200"
                >
                  {isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmitting
                    ? (isHindi ? 'सहेज रहे हैं...' : 'Saving...')
                    : editingProperty
                    ? (isHindi ? 'संपत्ति अपडेट करें' : 'Update Property')
                    : (isHindi ? 'संपत्ति बनाएं' : 'Create Property')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
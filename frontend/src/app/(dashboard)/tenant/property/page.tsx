'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  Building,
  MapPin,
  Phone,
  Mail,
  Shield,
  Wifi,
  Sparkles,
  User,
  Clock,
  CheckCircle2
} from 'lucide-react';

const amenityMap: Record<string, string> = {
  '24/7 Water Supply': '24x7 जल आपूर्ति (24/7 Water)',
  '24x7 Water Supply': '24x7 जल आपूर्ति (24/7 Water)',
  'RO Drinking Water': 'RO शुद्ध पेयजल (RO Water)',
  'CCTV Security': 'सीसीटीवी सुरक्षा (CCTV Security)',
  'High-Speed Wi-Fi': 'हाई-स्पीड वाई-फ़ाई (Wi-Fi)',
  'Bike Parking': 'बाइक पार्किंग (Bike Parking)',
  'Dedicated Parking': 'पार्किंग सुविधा (Dedicated Parking)',
  'Power Backup': 'पावर बैकअप (Power Backup)',
  'Daily Cleaning': 'दैनिक सफाई (Daily Cleaning)',
  'Geyser': 'गीजर (Geyser)',
  'Washing Machine': 'वॉशिंग मशीन (Washing Machine)',
  'Fire Extinguisher': 'अग्निशामक यंत्र (Fire Extinguisher)'
};

export default function TenantPropertyPage() {
  const { isHindi } = useLanguage();
  const [property, setProperty] = useState<any>(null);
  const [tenant, setTenant] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        const res = await api.get('/auth/me');
        if (res.data?.success && res.data.user?.tenantData) {
          setTenant(res.data.user.tenantData);
          setProperty(res.data.user.tenantData.propertyId);
        }
      } catch (err) {
        console.error('Failed to load property details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, []);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
          {isHindi ? 'मेरी आवासीय संपत्ति' : 'My Residence Property'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isHindi
            ? 'भवन विनिर्देश, सुविधाएं और मकान मालिक संपर्क विवरण।'
            : 'Building specifications, amenities, and owner contact details.'}
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">
          {isHindi ? 'संपत्ति जानकारी लोड हो रही है...' : 'Loading property info...'}
        </div>
      ) : !property ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
          <Building className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-navy-800">
            {isHindi ? 'कोई संपत्ति आवंटित नहीं है' : 'No Property Assigned'}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {isHindi
              ? 'अपने किराएदारी खाते को लिंक करने के लिए कृपया अपने मकान मालिक से संपर्क करें।'
              : 'Please contact your landlord to link your tenancy account.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Info Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <Building className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-navy-800">{property.name}</h2>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {property.address?.building ? `${property.address.building}, ` : ''}
                      {property.address?.street ? `${property.address.street}, ` : ''}
                      {property.address?.locality ? `${property.address.locality}, ` : ''}
                      {property.address?.city || ''}{property.address?.state ? `, ${property.address.state}` : ''}
                      {property.address?.pinCode || property.address?.pincode ? ` - ${property.address.pinCode || property.address.pincode}` : ''}
                    </span>
                  </div>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto">
                {isHindi ? 'सक्रिय निवास' : 'Active Residence'}
              </span>
            </div>

            {/* Landlord Contact Box */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isHindi ? 'संपत्ति मालिक का संपर्क' : 'Property Owner Contact'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="text-[10px] text-slate-400">
                      {isHindi ? 'मकान मालिक का नाम' : 'Landlord Name'}
                    </p>
                    <p className="font-bold text-navy-800">
                      {property.ownerDisplayName || (isHindi ? 'मकान मालिक' : 'Property Owner')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-emerald-600" />
                  <div>
                    <p className="text-[10px] text-slate-400">
                      {isHindi ? 'संपर्क नंबर' : 'Contact Number'}
                    </p>
                    <p className="font-bold text-navy-800 font-mono">{property.ownerContact || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-indigo-600" />
                  <div>
                    <p className="text-[10px] text-slate-400">
                      {isHindi ? 'ईमेल पता' : 'Email Address'}
                    </p>
                    <p className="font-bold text-navy-800">
                      {property.ownerEmail || (isHindi ? 'मालिक से संपर्क करें' : 'Contact Owner')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Amenities */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isHindi ? 'उपलब्ध सुविधाएं व व्यवस्थाएं' : 'Provided Facilities & Amenities'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {(property.amenities && property.amenities.length > 0
                  ? property.amenities
                  : ['24x7 Water Supply', 'RO Drinking Water', 'CCTV Security', 'High-Speed Wi-Fi', 'Bike Parking']
                ).map((amenity: string, idx: number) => {
                  const translated = isHindi ? (amenityMap[amenity] || amenity) : amenity;
                  return (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50/60 border border-blue-100 text-xs font-semibold text-blue-900"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                      <span>{translated}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
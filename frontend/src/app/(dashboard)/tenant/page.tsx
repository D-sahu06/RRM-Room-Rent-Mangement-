'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '../../../context/LanguageContext';
import { StatCard } from '../../../components/ui/StatCard';
import { Badge } from '../../../components/ui/Badge';
import { formatCurrency } from '../../../lib/utils';
import {
  Home,
  KeyRound,
  IndianRupee,
  Zap,
  QrCode,
  FileText,
  MessageSquareWarning,
  Wrench,
  ArrowRight,
  Phone,
  MapPin,
  ShieldCheck
} from 'lucide-react';

export default function TenantDashboard() {
  const { user } = useAuth();
  const { isHindi } = useLanguage();
  const tenantData = user?.tenantData;
  const property = tenantData?.propertyId;
  const room = tenantData?.roomId;

  const getRoomTypeDisplay = () => {
    if (!room) return isHindi ? 'सिंगल बेड' : 'Single Bed';
    const type = room.roomType || 'single';
    if (isHindi) {
      if (type === 'single') return `सिंगल (मंजिल ${room.floor || 0})`;
      if (type === 'double') return `डबल (मंजिल ${room.floor || 0})`;
      if (type === 'shared') return `शेयर्ड (मंजिल ${room.floor || 0})`;
      return `${type} (मंजिल ${room.floor || 0})`;
    }
    return `${type} (Floor ${room.floor || 0})`;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
              {isHindi ? 'किराएदार पोर्टल' : 'Tenant Portal'}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {isHindi ? 'आवंटित संपत्ति' : 'Assigned Property'}: {property?.name || 'Gourav Home'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-semibold text-navy-800 tracking-tight">
            {isHindi ? `नमस्ते, ${user?.name || 'निवासी'}! 👋` : `Hello, ${user?.name || 'Resident'}! 👋`}
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-xl">
            {isHindi
              ? 'आपके निवासी पोर्टल में स्वागत है। अपने कमरे का विवरण देखें, मकान मालिक UPI QR से किराया भरें, बिजली मीटर ट्रैक करें और रखरखाव अनुरोध दर्ज करें।'
              : 'Welcome to your resident portal. View your room details, pay rent via owner UPI QR, track electricity, and raise maintenance requests.'}
          </p>
        </div>

        {/* Quick Action Button: Pay Online */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/tenant/pay"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all transform hover:-translate-y-0.5"
          >
            <QrCode className="w-4 h-4" />
            <span>{isHindi ? 'किराया भरें (UPI)' : 'Pay Rent (UPI)'}</span>
          </Link>
          <Link
            href="/tenant/receipts"
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-bold bg-slate-100 text-navy-800 hover:bg-slate-200 transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>{isHindi ? 'रसीदें देखें' : 'View Receipts'}</span>
          </Link>
        </div>
      </div>

      {/* Tenant Primary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title={isHindi ? 'मेरा कमरा' : 'My Room'}
          value={room ? (isHindi ? `कमरा ${room.roomNumber}` : `Room ${room.roomNumber}`) : (isHindi ? 'कमरा 01' : 'Room 01')}
          subtitle={getRoomTypeDisplay()}
          icon={KeyRound}
          color="navy"
        />
        <StatCard
          title={isHindi ? 'मासिक किराया' : 'Monthly Rent'}
          value={formatCurrency(room?.monthlyRent || 1700)}
          subtitle={isHindi ? 'प्रत्येक माह की 1 तारीख को देय' : 'Due on 1st of each month'}
          icon={IndianRupee}
          color="blue"
        />
        <StatCard
          title={isHindi ? 'सबमीटर दर' : 'Submeter Rate'}
          value={`₹${room?.electricityRatePerUnit || 9} / Unit`}
          subtitle={`${isHindi ? 'मीटर' : 'Meter'}: ${room?.meterNumber || '01'}`}
          icon={Zap}
          color="amber"
        />
        <StatCard
          title={isHindi ? 'खाता स्थिति' : 'Account Status'}
          value={user?.status ? (isHindi ? 'सक्रिय (ACTIVE)' : user.status.toUpperCase()) : (isHindi ? 'सक्रिय' : 'ACTIVE')}
          subtitle={isHindi ? 'सत्यापित किराएदार' : 'Verified Tenant'}
          icon={ShieldCheck}
          color="emerald"
        />
      </div>

      {/* Property & Landlord Details Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-navy-800">
              {isHindi ? 'मेरी संपत्ति का विवरण' : 'My Property Details'}
            </h3>
            <p className="text-xs text-slate-500">
              {isHindi ? 'आधिकारिक निवास और मकान मालिक संपर्क' : 'Official residence & landlord contact'}
            </p>
          </div>
          <Badge variant="info">{isHindi ? 'निवासी (Occupant)' : 'Occupant'}</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Home className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium block">
                  {isHindi ? 'संपत्ति का नाम' : 'Property Name'}
                </span>
                <span className="font-bold text-navy-800 text-base">{property?.name || 'Gourav Home'}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium block">
                  {isHindi ? 'भवन का पता' : 'Building Address'}
                </span>
                <span className="font-medium text-slate-700">
                  {property?.address
                    ? typeof property.address === 'string'
                      ? property.address
                      : `${property.address.building || ''}, ${property.address.locality || ''}, ${property.address.city || ''}, ${property.address.state || ''} - ${property.address.pinCode || ''}`
                    : '289, kushwah Nagar, Indore, M.P - 452001'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium block">
                  {isHindi ? 'मकान मालिक संपर्क' : 'Property Owner Contact'}
                </span>
                <span className="font-bold text-slate-800">
                  {property?.ownerDisplayName || 'Gourav Sahu'} • {property?.ownerContact || '9179637395'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Pay CTA Banner */}
          <div className="bg-gradient-to-br from-navy-800 to-navy-900 text-white rounded-2xl p-6 shadow-md flex flex-col justify-between h-full">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/20 px-2.5 py-1 rounded-md border border-blue-400/20 inline-block mb-3">
                {isHindi ? 'डायरेक्ट UPI भुगतान' : 'Direct UPI Payment'}
              </span>
              <h4 className="text-lg font-bold mb-1">
                {isHindi ? 'मकान मालिक के UPI द्वारा किराया भरें' : 'Pay Rent via Landlord UPI'}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isHindi
                  ? 'Google Pay, PhonePe, या Paytm में मकान मालिक के UPI QR कोड को स्कैन करें और तत्काल सत्यापन के लिए अपना 12-अंकीय UTR संदर्भ सबमिट करें।'
                  : "Scan the owner's personal UPI QR code in Google Pay, PhonePe, or Paytm, and submit your 12-digit UTR reference for immediate verification."}
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/tenant/pay"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
              >
                <span>{isHindi ? 'UPI QR खोलें और भुगतान सबमिट करें' : 'Open UPI QR & Submit Payment'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Service Cards: Complaints & Maintenance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <MessageSquareWarning className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-navy-800 text-base mb-1">
              {isHindi ? 'शिकायत दर्ज करें' : 'Report a Complaint'}
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isHindi
                ? 'ध्वनि प्रदूषण, सफाई या पड़ोस से जुड़ी कोई समस्या है? सीधे मकान मालिक को गोपनीय शिकायत भेजें। अन्य किराएदार आपकी शिकायतें नहीं देख सकते।'
                : 'Facing noise disturbance, cleanliness, or neighborhood issues? Submit a private complaint directly to the owner. Other tenants cannot view your complaints.'}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              href="/tenant/complaints"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
            >
              <span>{isHindi ? 'शिकायत भेजें' : 'Submit Complaint'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3">
              <Wrench className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-navy-800 text-base mb-1">
              {isHindi ? 'रखरखाव अनुरोध (Maintenance)' : 'Maintenance Request'}
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isHindi
                ? 'बिजली सॉकेट, पंखे, प्लंबिंग, नल या दरवाज़े के लॉक में खराबी है? फ़ोटो अपलोड करें और मरम्मत अनुरोध भेजें।'
                : 'Need repairs for electrical sockets, ceiling fans, plumbing, taps, or door locks? Upload a photo and report repair requirements.'}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              href="/tenant/maintenance"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
            >
              <span>{isHindi ? 'मरम्मत अनुरोध भेजें' : 'Request Maintenance'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

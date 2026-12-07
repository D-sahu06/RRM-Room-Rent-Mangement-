'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/Badge';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  KeyRound,
  DoorOpen,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';

const roomAmenityMap: Record<string, string> = {
  'Bed with Mattress': 'गद्दे सहित बिस्तर (Bed with Mattress)',
  'Ceiling Fan': 'छत का पंखा (Ceiling Fan)',
  'Attached Bathroom': 'अटैच्ड बाथरूम (Attached Bathroom)',
  'LED Light Tube': 'एलईडी लाइट (LED Light)',
  'Wardrobe': 'अलमारी (Wardrobe)',
  'Bed': 'बिस्तर (Bed)',
  'Fan': 'पंखा (Fan)',
  'Light': 'लाइट (Light)',
  'Attached Bath': 'अटैच्ड बाथ (Attached Bath)'
};

export default function TenantRoomPage() {
  const { isHindi } = useLanguage();
  const [tenant, setTenant] = useState<any>(null);
  const [room, setRoom] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const res = await api.get('/auth/me');
        if (res.data?.success && res.data.user?.tenantData) {
          setTenant(res.data.user.tenantData);
          setRoom(res.data.user.tenantData.roomId);
        }
      } catch (err) {
        console.error('Failed to load room details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRoom();
  }, []);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
          {isHindi ? 'मेरा आवंटित कमरा' : 'My Assigned Room'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isHindi
            ? 'कमरे का विस्तृत विवरण, सबमीटर दरें और अनुबंध की शर्तें।'
            : 'Detailed room specifications, submeter tariffs, and lease terms.'}
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">
          {isHindi ? 'कमरे की जानकारी लोड हो रही है...' : 'Loading room info...'}
        </div>
      ) : !room ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
          <KeyRound className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-navy-800">
            {isHindi ? 'कोई कमरा आवंटित नहीं है' : 'No Room Allotted'}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {isHindi
              ? 'आपको कोई कमरा आवंटित नहीं किया गया है। कृपया अपने मकान मालिक से संपर्क करें।'
              : 'You do not have an active room allotted. Please contact your landlord.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Room Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <KeyRound className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-navy-800">
                      {isHindi ? 'कमरा' : 'Room'} {room.roomNumber}
                    </h2>
                    <Badge variant="success" size="sm">
                      {isHindi ? 'आपके द्वारा अधिग्रहित' : 'Occupied by You'}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 capitalize">
                    {room.roomType} {isHindi ? 'कमरा' : 'Room'} • {isHindi ? 'मंजिल' : 'Floor Level'} {room.floor}
                  </p>
                </div>
              </div>
            </div>

            {/* Tariff and Deposit Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p className="text-[10px] text-slate-400 font-semibold uppercase">
                  {isHindi ? 'मासिक किराया' : 'Monthly Rent'}
                </p>
                <p className="text-xl font-bold text-navy-800 mt-1">
                  {formatCurrency(tenant?.monthlyRent || room.monthlyRent)}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {isHindi ? 'प्रत्येक माह की 1 तारीख को देय' : 'Due on 1st of every month'}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p className="text-[10px] text-slate-400 font-semibold uppercase">
                  {isHindi ? 'सुरक्षा जमा (Deposit)' : 'Security Deposit'}
                </p>
                <p className="text-xl font-bold text-navy-800 mt-1">
                  {formatCurrency(tenant?.securityDeposit || room.securityDeposit)}
                </p>
                <p className="text-[10px] text-emerald-600 mt-0.5 font-medium">
                  {isHindi ? 'कमरा खाली करने पर वापसी योग्य' : 'Refundable upon vacating'}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p className="text-[10px] text-slate-400 font-semibold uppercase">
                  {isHindi ? 'बिजली दर' : 'Electricity Tariff'}
                </p>
                <p className="text-xl font-bold text-blue-600 mt-1">
                  ₹{room.electricityRatePerUnit || 8} / {isHindi ? 'यूनिट' : 'Unit'}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {isHindi ? 'खपत के अनुसार सबमीटर बिलिंग' : 'Submeter billed as per usage'}
                </p>
              </div>
            </div>

            {/* Room Amenities */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isHindi ? 'कमरे में उपलब्ध सुविधाएं' : 'Included Room Amenities'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {(room.amenities && room.amenities.length > 0
                  ? room.amenities
                  : ['Bed with Mattress', 'Ceiling Fan', 'Attached Bathroom', 'LED Light Tube', 'Wardrobe']
                ).map((item: string, idx: number) => {
                  const translated = isHindi ? (roomAmenityMap[item] || item) : item;
                  return (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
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
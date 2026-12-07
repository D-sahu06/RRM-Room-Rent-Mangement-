'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../../context/AuthContext';
import { useLanguage } from '../../../../context/LanguageContext';
import api from '../../../../lib/api';
import {
  Settings,
  Shield,
  Lock,
  Save,
  CheckCircle2,
  AlertCircle,
  X,
  Server,
  Database,
  Cpu
} from 'lucide-react';

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const { isHindi } = useLanguage();
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (newPassword !== confirmPassword) {
      setPwdError(isHindi ? 'नए पासवर्ड मेल नहीं खाते' : 'New passwords do not match');
      return;
    }

    try {
      setPwdSubmitting(true);
      const res = await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });

      if (res.data?.success) {
        setPwdSuccess(
          isHindi
            ? 'मास्टर व्यवस्थापक पासवर्ड सफलतापूर्वक बदल दिया गया!'
            : 'Master administrator password changed successfully!'
        );
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      setPwdError(err.response?.data?.message || (isHindi ? 'पासवर्ड अपडेट करने में विफल' : 'Failed to update password'));
    } finally {
      setPwdSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
          {isHindi ? 'सिस्टम और सुरक्षा कॉन्फ़िगरेशन' : 'System & Security Configuration'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isHindi
            ? 'मास्टर प्रशासनिक क्रेडेंशियल, सिस्टम स्वास्थ्य मेट्रिक्स और प्लेटफ़ॉर्म सुरक्षा नीतियां।'
            : 'Master administrative credentials, system health metrics, and platform security policies.'}
        </p>
      </div>

      {/* System Health Overview */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-navy-800 flex items-center gap-2">
          <Server className="w-5 h-5 text-blue-600" />
          <span>{isHindi ? 'सिस्टम परिवेश स्थिति' : 'System Environment Status'}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2 text-emerald-600 font-bold mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>{isHindi ? 'मोंगोडीबी डेटाबेस इंजन' : 'MongoDB Engine'}</span>
            </div>
            <p className="text-slate-600">Local Instance on Port 27017</p>
            <p className="text-[10px] text-slate-400 mt-1">Database: room_rent_db</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2 text-emerald-600 font-bold mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>{isHindi ? 'एपीआई गेटवे' : 'API Gateway'}</span>
            </div>
            <p className="text-slate-600">Express + TypeScript API</p>
            <p className="text-[10px] text-slate-400 mt-1">Port: 5000 / Environment: Local</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2 text-emerald-600 font-bold mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>{isHindi ? 'आरबीएसी सुरक्षा' : 'RBAC Security'}</span>
            </div>
            <p className="text-slate-600">JWT Token Version Invalidation</p>
            <p className="text-[10px] text-slate-400 mt-1">
              {isHindi ? 'अवधि: निरसन के साथ 7 दिन' : 'Expiry: 7 Days with revocation'}
            </p>
          </div>
        </div>
      </div>

      {/* Super Admin Password Change Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-800">
              {isHindi ? 'मास्टर पासवर्ड बदलें' : 'Change Master Password'}
            </h2>
            <p className="text-xs text-slate-400">
              {isHindi ? 'सुपर एडमिन खाता क्रेडेंशियल अपडेट करें।' : 'Update Super Admin account credentials.'}
            </p>
          </div>
        </div>

        {pwdSuccess && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            {pwdSuccess}
          </div>
        )}

        {pwdError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
            {pwdError}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">
              {isHindi ? 'वर्तमान मास्टर पासवर्ड *' : 'Current Master Password *'}
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'नया पासवर्ड *' : 'New Password *'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'नए पासवर्ड की पुष्टि करें *' : 'Confirm New Password *'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={pwdSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-amber-600 text-white hover:bg-amber-700 shadow-sm transition-all disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              <span>
                {pwdSubmitting
                  ? (isHindi ? 'अपडेट हो रहा है...' : 'Updating...')
                  : (isHindi ? 'नया मास्टर पासवर्ड सहेजें' : 'Save New Master Password')}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

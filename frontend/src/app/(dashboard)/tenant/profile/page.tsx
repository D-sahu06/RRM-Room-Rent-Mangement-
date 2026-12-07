'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../../context/AuthContext';
import { useLanguage } from '../../../../context/LanguageContext';
import api from '../../../../lib/api';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  Save,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldCheck,
  Building
} from 'lucide-react';

export default function TenantProfilePage() {
  const { user } = useAuth();
  const { isHindi } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  // Profile data
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    permanentAddress: '',
    emergencyName: '',
    emergencyPhone: ''
  });

  // Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await api.get('/auth/me');
        if (res.data?.success && res.data.user) {
          const u = res.data.user;
          const t = u.tenantData;
          setProfileData({
            name: u.name || '',
            email: u.email || '',
            phone: u.phone || '',
            permanentAddress: t?.permanentAddress || '',
            emergencyName: t?.emergencyContact?.name || '',
            emergencyPhone: t?.emergencyContact?.phone || ''
          });
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setToastMsg('');
    try {
      setSubmitting(true);
      const res = await api.put('/auth/profile', {
        name: profileData.name,
        email: profileData.email
      });

      if (res.data?.success) {
        setToastMsg(isHindi ? 'प्रोफ़ाइल विवरण सफलतापूर्वक अपडेट हो गया!' : 'Profile details updated successfully!');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || (isHindi ? 'प्रोफ़ाइल अपडेट करने में विफल' : 'Failed to update profile'));
    } finally {
      setSubmitting(false);
    }
  };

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
        setPwdSuccess(isHindi ? 'पासवर्ड सफलतापूर्वक बदल दिया गया!' : 'Password changed successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      setPwdError(err.response?.data?.message || (isHindi ? 'पासवर्ड बदलने में विफल' : 'Failed to change password'));
    } finally {
      setPwdSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
          {isHindi ? 'मेरा निवासी प्रोफाइल' : 'My Resident Profile'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isHindi
            ? 'अपनी संपर्क जानकारी, आपातकालीन फ़ोन नंबर और खाता क्रेडेंशियल प्रबंधित करें।'
            : 'Manage your contact information, emergency phone numbers, and account credentials.'}
        </p>
      </div>

      {toastMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Profile Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-800">
              {isHindi ? 'व्यक्तिगत जानकारी' : 'Personal Information'}
            </h2>
            <p className="text-xs text-slate-400">
              {isHindi
                ? 'आधिकारिक संचार के लिए अपना संपर्क विवरण अद्यतित रखें।'
                : 'Keep your contact details up to date for official communication.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'पूरा कानूनी नाम *' : 'Full Legal Name *'}
              </label>
              <input
                type="text"
                required
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'ईमेल पता' : 'Email Address'}
              </label>
              <input
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'मोबाइल नंबर (लॉगिन पहचानकर्ता)' : 'Mobile Number (Login Identifier)'}
              </label>
              <input
                type="text"
                disabled
                value={profileData.phone}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-mono"
              />
              <span className="text-[10px] text-slate-400">
                {isHindi ? 'किरायेदार लॉगिन सत्यापन के लिए उपयोग किया जाता है।' : 'Used for tenant login verification.'}
              </span>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'स्थायी घर का पता' : 'Permanent Home Address'}
              </label>
              <input
                type="text"
                disabled
                value={profileData.permanentAddress || (isHindi ? 'आधार रिकॉर्ड के अनुसार' : 'As per Aadhaar record')}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'आपातकालीन संपर्क व्यक्ति' : 'Emergency Contact Person'}
              </label>
              <input
                type="text"
                disabled
                value={profileData.emergencyName || (isHindi ? 'अभिभावक / माता-पिता' : 'Parent / Guardian')}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'आपातकालीन फ़ोन नंबर' : 'Emergency Phone Number'}
              </label>
              <input
                type="text"
                disabled
                value={profileData.emergencyPhone || '—'}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 font-mono"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? (isHindi ? 'सहेजा जा रहा...' : 'Saving...') : (isHindi ? 'प्रोफ़ाइल विवरण सहेजें' : 'Save Profile Details')}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Password Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-800">
              {isHindi ? 'सुरक्षा एवं पासवर्ड' : 'Security & Password'}
            </h2>
            <p className="text-xs text-slate-400">
              {isHindi ? 'अपना खाता लॉगिन पासवर्ड अपडेट करें।' : 'Update your account login password.'}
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
              {isHindi ? 'वर्तमान पासवर्ड *' : 'Current Password *'}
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
              <span>{pwdSubmitting ? (isHindi ? 'अपडेट हो रहा...' : 'Updating...') : (isHindi ? 'पासवर्ड अपडेट करें' : 'Update Password')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

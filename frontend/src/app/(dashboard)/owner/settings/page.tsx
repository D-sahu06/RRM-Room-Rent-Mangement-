'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../../context/AuthContext';
import { useLanguage } from '../../../../context/LanguageContext';
import api from '../../../../lib/api';
import {
  Settings,
  User,
  QrCode,
  Lock,
  CheckCircle2,
  AlertCircle,
  X,
  Save,
  Phone,
  Mail,
  Building
} from 'lucide-react';

export default function OwnerSettingsPage() {
  const { user } = useAuth();
  const { isHindi } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  // Profile Form
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    address: '',
    upiId: ''
  });

  // Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    const fetchMe = async () => {
      try {
        setLoading(true);
        const res = await api.get('/auth/me');
        if (res.data?.success && res.data.user) {
          const u = res.data.user;
          setProfileData({
            name: u.name || '',
            email: u.email || '',
            address: u.ownerProfile?.address || '',
            upiId: u.ownerProfile?.upiId || ''
          });
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setToastMsg('');
    try {
      setSubmitting(true);
      const res = await api.put('/auth/profile', {
        name: profileData.name,
        email: profileData.email,
        ownerProfile: {
          address: profileData.address,
          upiId: profileData.upiId
        }
      });

      if (res.data?.success) {
        setToastMsg(
          isHindi
            ? 'प्रोफाइल और UPI सेटिंग्स सफलतापूर्वक सुरक्षित की गईं!'
            : 'Profile and UPI settings updated successfully!'
        );
      }
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message ||
          (isHindi ? 'प्रोफाइल अपडेट करने में त्रुटि हुई' : 'Failed to update profile')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (newPassword !== confirmPassword) {
      setPwdError(
        isHindi ? 'नए पासवर्ड मेल नहीं खाते' : 'New passwords do not match'
      );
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
          isHindi ? 'पासवर्ड सफलतापूर्वक बदल दिया गया!' : 'Password changed successfully!'
        );
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      setPwdError(
        err.response?.data?.message ||
          (isHindi ? 'पासवर्ड बदलने में विफलता' : 'Failed to change password')
      );
    } finally {
      setPwdSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
          {isHindi ? 'मकान मालिक प्रोफाइल और सेटिंग्स' : 'Landlord Profile & Settings'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isHindi
            ? 'अपनी व्यक्तिगत जानकारी, बैंक UPI विवरण और सुरक्षा पासवर्ड प्रबंधित करें।'
            : 'Manage your personal profile, bank UPI payment details, and security credentials.'}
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

      {/* Profile & UPI Form */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-800">
              {isHindi ? 'खाता एवं भुगतान विन्यास' : 'Account & Payment Configuration'}
            </h2>
            <p className="text-xs text-slate-400">
              {isHindi
                ? 'अपने संपर्क विवरण और किराएदार भुगतान निर्देश सेट करें।'
                : 'Configure your contact details and tenant payment instructions.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'पूरा नाम' : 'Full Name'}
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
                {isHindi ? 'संपर्क फोन' : 'Contact Phone'}
              </label>
              <input
                type="text"
                disabled
                value={user?.phone || ''}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-mono"
              />
              <span className="text-[10px] text-slate-400">
                {isHindi
                  ? 'लॉगिन फोन नंबर सीधे नहीं बदला जा सकता।'
                  : 'Login phone number cannot be changed directly.'}
              </span>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'पंजीकृत पता' : 'Registered Address'}
              </label>
              <input
                type="text"
                placeholder={isHindi ? 'कार्यालय या आवास का पता' : 'Owner office or home address'}
                value={profileData.address}
                onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {/* UPI Settings */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="font-bold text-navy-800 text-xs mb-3 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-emerald-600" />
              <span>{isHindi ? 'UPI भुगतान संग्रह जानकारी' : 'UPI Payment Collection Info'}</span>
            </h3>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'मकान मालिक UPI ID / VPA *' : 'Landlord UPI ID / VPA *'}
              </label>
              <input
                type="text"
                placeholder="e.g. sahu@oksbi, landlord@upi"
                value={profileData.upiId}
                onChange={(e) => setProfileData({ ...profileData, upiId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                {isHindi
                  ? 'यह UPI ID सभी किराएदारों को दिखाई देगी जब वे UPI QR कोड द्वारा किराया भरेंगे।'
                  : 'This UPI ID is displayed to all tenants when they pay rent via UPI QR Code.'}
              </p>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>
                {submitting
                  ? (isHindi ? 'सहेजा जा रहा है...' : 'Saving...')
                  : (isHindi ? 'बदलाव सुरक्षित करें' : 'Save Changes')}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Change Password Form */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-800">
              {isHindi ? 'पासवर्ड बदलें' : 'Change Password'}
            </h2>
            <p className="text-xs text-slate-400">
              {isHindi ? 'अपना लॉगिन पासवर्ड सुरक्षित रूप से बदलें।' : 'Update your login password securely.'}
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
              <span>
                {pwdSubmitting
                  ? (isHindi ? 'अपडेट हो रहा है...' : 'Updating...')
                  : (isHindi ? 'पासवर्ड अपडेट करें' : 'Update Password')}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
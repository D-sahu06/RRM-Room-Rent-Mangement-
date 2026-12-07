'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/utils';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  QrCode,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  X,
  Zap,
  Info,
  ShieldCheck,
  Send,
  Banknote,
  Calendar,
  UserCheck
} from 'lucide-react';

export default function TenantPayPage() {
  const { isHindi } = useLanguage();
  const [tenantInfo, setTenantInfo] = useState<any>(null);
  const [rentBills, setRentBills] = useState<any[]>([]);
  const [electricityBills, setElectricityBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Payment mode: 'upi' | 'cash'
  const [paymentMode, setPaymentMode] = useState<'upi' | 'cash'>('upi');

  // Payment form
  const [selectedBillType, setSelectedBillType] = useState<'rent' | 'electricity' | 'custom'>('rent');
  const [selectedBillId, setSelectedBillId] = useState('');
  const [amount, setAmount] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [cashHandedTo, setCashHandedTo] = useState('');
  const [cashDate, setCashDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [meRes, rentRes, elecRes] = await Promise.all([
          api.get('/auth/me'),
          api.get('/rent'),
          api.get('/electricity')
        ]);

        if (meRes.data?.success) {
          const tData = meRes.data.user?.tenantData;
          setTenantInfo(tData);
          const ownerName = tData?.ownerId?.name || tData?.propertyId?.ownerDisplayName || 'Landlord';
          setCashHandedTo(ownerName);
        }
        if (rentRes.data?.success) {
          const unpaid = rentRes.data.data.filter((b: any) => b.remainingBalance > 0);
          setRentBills(unpaid);
          if (unpaid.length > 0) {
            setSelectedBillId(unpaid[0]._id);
            setAmount(String(unpaid[0].remainingBalance));
          }
        }
        if (elecRes.data?.success) {
          const unpaidElec = elecRes.data.data.filter((b: any) => b.status === 'unpaid');
          setElectricityBills(unpaidElec);
        }
      } catch (err) {
        console.error('Failed to load payment portal:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleBillTypeChange = (type: 'rent' | 'electricity' | 'custom') => {
    setSelectedBillType(type);
    if (type === 'rent') {
      if (rentBills.length > 0) {
        setSelectedBillId(rentBills[0]._id);
        setAmount(String(rentBills[0].remainingBalance));
      } else {
        setSelectedBillId('');
        setAmount('');
      }
    } else if (type === 'electricity') {
      if (electricityBills.length > 0) {
        setSelectedBillId(electricityBills[0]._id);
        setAmount(String(electricityBills[0].totalAmount));
      } else {
        setSelectedBillId('');
        setAmount('');
      }
    } else {
      setSelectedBillId('');
      setAmount('');
    }
  };

  const handleBillSelect = (billId: string) => {
    setSelectedBillId(billId);
    if (selectedBillType === 'rent') {
      const b = rentBills.find((x) => x._id === billId);
      if (b) setAmount(String(b.remainingBalance));
    } else if (selectedBillType === 'electricity') {
      const b = electricityBills.find((x) => x._id === billId);
      if (b) setAmount(String(b.totalAmount));
    }
  };

  const landlordUpi =
    tenantInfo?.ownerId?.ownerProfile?.upiId ||
    tenantInfo?.propertyId?.ownerId?.ownerProfile?.upiId ||
    '7869135959@upi';

  const landlordName =
    tenantInfo?.ownerId?.ownerProfile?.upiDisplayName ||
    tenantInfo?.ownerId?.name ||
    tenantInfo?.propertyId?.ownerDisplayName ||
    'Shivcharan Sahu';

  // Construct standard Indian UPI URI
  const upiPayUri = `upi://pay?pa=${encodeURIComponent(landlordUpi)}&pn=${encodeURIComponent(
    landlordName
  )}&am=${amount || '0'}&cu=INR&tn=${encodeURIComponent(`Room Rent Payment ${tenantInfo?.roomId?.roomNumber || ''}`)}`;

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
    upiPayUri
  )}`;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(landlordUpi);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!amount || Number(amount) <= 0) {
      setErrorMsg(isHindi ? 'कृपया मान्य भुगतान राशि दर्ज करें।' : 'Please enter a valid payment amount.');
      return;
    }

    if (paymentMode === 'upi' && (!transactionRef || transactionRef.trim().length < 6)) {
      setErrorMsg(
        isHindi
          ? 'कृपया बैंक संदर्भ / UTR नंबर दर्ज करें (आमतौर पर 12 अंक)'
          : 'Please enter a valid Bank Reference / UTR Number (usually 12 digits)'
      );
      return;
    }

    if (paymentMode === 'cash' && !cashHandedTo.trim()) {
      setErrorMsg(
        isHindi
          ? 'कृपया उस व्यक्ति का नाम दर्ज करें जिसे नकद दिया गया।'
          : 'Please enter the name of the person cash was handed over to.'
      );
      return;
    }

    try {
      setSubmitting(true);
      const payload: any = {
        amount: Number(amount),
        paymentMethod: paymentMode,
        billType: selectedBillType === 'custom' ? 'other' : selectedBillType,
        transactionReference: paymentMode === 'upi' ? transactionRef.trim() : undefined,
        cashHandedTo: paymentMode === 'cash' ? cashHandedTo.trim() : undefined,
        paymentDate: paymentMode === 'cash' ? cashDate : undefined,
        notes: notes.trim() || undefined
      };

      if (selectedBillType === 'rent' && selectedBillId) {
        payload.rentBillId = selectedBillId;
        const b = rentBills.find((x) => x._id === selectedBillId);
        if (b) payload.billingMonth = b.billingMonth;
      } else if (selectedBillType === 'electricity' && selectedBillId) {
        payload.electricityBillId = selectedBillId;
        const b = electricityBills.find((x) => x._id === selectedBillId);
        if (b) payload.billingMonth = b.billingMonth;
      }

      const res = await api.post('/payments/submit', payload);
      if (res.data?.success) {
        setSuccessMsg(
          paymentMode === 'cash'
            ? isHindi
              ? 'नकद भुगतान विवरण सफलतापूर्वक दर्ज! मकान मालिक सत्यापन की प्रतीक्षा है।'
              : 'Cash payment details recorded successfully! Awaiting landlord verification.'
            : isHindi
            ? 'भुगतान सफलतापूर्वक प्रस्तुत किया गया! मकान मालिक सत्यापन के बाद रसीद जारी करेंगे।'
            : 'Payment submitted successfully! Your landlord will verify the UTR and issue your receipt.'
        );
        setTransactionRef('');
        setNotes('');
      }
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || (isHindi ? 'भुगतान प्रस्तुत करने में विफल' : 'Failed to submit payment')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-navy-800 tracking-tight">
          {isHindi ? 'किराया और बकाया भुगतान' : 'Pay Rent & Dues'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isHindi
            ? 'UPI QR कोड द्वारा आसानी से भुगतान करें या मकान मालिक को दिए गए नकद की जानकारी दर्ज करें।'
            : 'Pay easily via UPI QR code or record your Cash in Hand payment for room rent and electricity.'}
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Side: Dynamic Info Card (UPI QR or Cash In Hand) */}
        {paymentMode === 'upi' ? (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col items-center text-center space-y-4">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
              {isHindi ? 'मकान मालिक का अधिकृत UPI' : 'Official Landlord UPI'}
            </span>

            <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-inner">
              <img
                src={qrImageUrl}
                alt="Landlord UPI QR Code"
                className="w-48 h-48 rounded-xl object-contain"
              />
            </div>

            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                {isHindi ? 'प्राप्तकर्ता का नाम' : 'Payee Name'}
              </p>
              <p className="text-base font-bold text-navy-800">{landlordName}</p>
            </div>

            <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
              <div className="text-left overflow-hidden mr-2">
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">UPI ID / VPA</span>
                <span className="text-xs font-mono font-bold text-slate-700 truncate block">{landlordUpi}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-blue-600 transition-colors shadow-xs flex-shrink-0 flex items-center gap-1 text-xs font-bold"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? (isHindi ? 'कॉपी हुआ' : 'Copied') : (isHindi ? 'कॉपी' : 'Copy')}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold pt-1">
              <ShieldCheck className="w-4 h-4" />
              <span>{isHindi ? 'Google Pay, PhonePe, Paytm व BHIM समर्थित' : 'Supports Google Pay, PhonePe, Paytm & BHIM'}</span>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40 rounded-3xl p-6 border border-emerald-200/80 shadow-sm flex flex-col items-center text-center space-y-4 justify-between">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              {isHindi ? 'नकद भुगतान (Cash)' : 'Cash In Hand Payment'}
            </span>

            <div className="w-24 h-24 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center my-2 shadow-xs">
              <Banknote className="w-12 h-12" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-navy-800">
                {isHindi ? 'मकान मालिक को नकद भुगतान' : 'Cash Payment to Landlord'}
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                {isHindi
                  ? 'नकद राशि सीधे अपने मकान मालिक को दें और आधिकारिक रसीद के लिए यहाँ विवरण दर्ज करें।'
                  : 'Hand over the cash amount directly to your landlord or property manager and record the details here for official receipt issuance.'}
              </p>
            </div>

            <div className="w-full bg-white border border-emerald-200 rounded-2xl p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between items-center border-b border-emerald-100 pb-2">
                <span className="text-slate-500 font-semibold">{isHindi ? 'मकान मालिक:' : 'Landlord / Recipient:'}</span>
                <span className="font-bold text-navy-800">{landlordName}</span>
              </div>
              <div className="flex justify-between items-center border-b border-emerald-100 pb-2">
                <span className="text-slate-500 font-semibold">{isHindi ? 'संपत्ति:' : 'Property:'}</span>
                <span className="font-bold text-slate-700">{tenantInfo?.propertyId?.name || 'Sahu Home'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-semibold">{isHindi ? 'कमरा नंबर:' : 'Room Number:'}</span>
                <span className="font-bold text-blue-700 font-mono">
                  {isHindi ? 'कमरा' : 'Room'} {tenantInfo?.roomId?.roomNumber || '—'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 font-semibold bg-emerald-100/60 p-2.5 rounded-xl w-full text-left">
              <Info className="w-4 h-4 flex-shrink-0 text-emerald-700" />
              <span>
                {isHindi
                  ? 'मकान मालिक पुष्टि के बाद डिजिटल रसीद जारी करेंगे।'
                  : 'Landlord will verify and approve your digital rent receipt.'}
              </span>
            </div>
          </div>
        )}

        {/* Right Side: Payment Form */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5 flex flex-col justify-between">
          <form onSubmit={handleSubmitPayment} className="space-y-4 text-xs">
            {/* Payment Mode Selector Tabs */}
            <div>
              <label className="block text-slate-600 font-semibold mb-1.5">
                {isHindi ? 'भुगतान का प्रकार चुनें *' : 'Choose Payment Method *'}
              </label>
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setPaymentMode('upi')}
                  className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all text-xs ${
                    paymentMode === 'upi'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>{isHindi ? 'ऑनलाइन (UPI)' : 'UPI Transfer'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('cash')}
                  className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all text-xs ${
                    paymentMode === 'cash'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>{isHindi ? 'नकद (Cash)' : 'Cash Payment'}</span>
                </button>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-2">
              <h2 className="text-base font-bold text-navy-800">
                {paymentMode === 'upi'
                  ? isHindi ? 'UPI भुगतान संदर्भ दर्ज करें' : 'Submit UPI Reference'
                  : isHindi ? 'नकद भुगतान विवरण दर्ज करें' : 'Submit Cash Details'}
              </h2>
            </div>

            {/* Bill Category Switcher */}
            <div className="flex rounded-xl bg-slate-100 p-1 gap-1">
              <button
                type="button"
                onClick={() => handleBillTypeChange('rent')}
                className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-colors ${
                  selectedBillType === 'rent' ? 'bg-white text-navy-800 shadow-xs' : 'text-slate-500'
                }`}
              >
                {isHindi ? 'कमरा किराया' : 'Rent Dues'}
              </button>
              <button
                type="button"
                onClick={() => handleBillTypeChange('electricity')}
                className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-colors ${
                  selectedBillType === 'electricity' ? 'bg-white text-navy-800 shadow-xs' : 'text-slate-500'
                }`}
              >
                {isHindi ? 'बिजली बिल' : 'Electricity'}
              </button>
              <button
                type="button"
                onClick={() => handleBillTypeChange('custom')}
                className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-colors ${
                  selectedBillType === 'custom' ? 'bg-white text-navy-800 shadow-xs' : 'text-slate-500'
                }`}
              >
                {isHindi ? 'अन्य / कस्टम' : 'Other / Custom'}
              </button>
            </div>

            {/* If Rent Bills available, let them pick */}
            {selectedBillType === 'rent' && rentBills.length > 0 && (
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'किराया माह चुनें' : 'Select Rent Month'}
                </label>
                <select
                  value={selectedBillId}
                  onChange={(e) => handleBillSelect(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {rentBills.map((b) => (
                    <option key={b._id} value={b._id}>
                      {isHindi ? 'माह:' : 'Month:'} {b.billingMonth} — {isHindi ? 'बाकी:' : 'Due:'}{' '}
                      {formatCurrency(b.remainingBalance)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* If Electricity Bills available, let them pick */}
            {selectedBillType === 'electricity' && electricityBills.length > 0 && (
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi ? 'बिजली बिल चुनें' : 'Select Electricity Bill'}
                </label>
                <select
                  value={selectedBillId}
                  onChange={(e) => handleBillSelect(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {electricityBills.map((b) => (
                    <option key={b._id} value={b._id}>
                      {isHindi ? 'माह:' : 'Month:'} {b.billingMonth} — {isHindi ? 'बाकी:' : 'Due:'}{' '}
                      {formatCurrency(b.totalAmount)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Payment Amount */}
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'भुगतान राशि (₹) *' : 'Payment Amount (₹) *'}
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder={isHindi ? 'भुगतान की गई राशि ₹ में' : 'Amount transferred in ₹'}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm"
              />
            </div>

            {/* Mode-specific fields */}
            {paymentMode === 'upi' ? (
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {isHindi
                    ? 'बैंक UTR / UPI संदर्भ नंबर (12 अंक) *'
                    : 'Bank UTR / UPI Transaction Reference (12 Digits) *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 402812345678"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  {isHindi
                    ? 'आप अपने बैंकिंग ऐप के रसीद से 12 अंकों का संदर्भ नंबर कॉपी कर सकते हैं।'
                    : 'You can copy the 12-digit UPI reference ID from your banking app transaction receipt.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3 p-3 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                <div>
                  <label className="block text-slate-700 font-bold mb-1 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isHindi ? 'नकद किसे सौंपा गया *' : 'Cash Handed Over To *'}</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Shivcharan Sahu (Owner)"
                    value={cashHandedTo}
                    onChange={(e) => setCashHandedTo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isHindi ? 'नकद देने की दिनांक *' : 'Date of Cash Handover *'}</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={cashDate}
                    onChange={(e) => setCashDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 font-semibold"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {isHindi ? 'टिप्पणी (वैकल्पिक)' : 'Remarks (Optional)'}
              </label>
              <input
                type="text"
                placeholder={
                  paymentMode === 'cash'
                    ? isHindi ? 'उदा. कमरा 01 का नवंबर माह का नकद किराया' : 'e.g. Cash in hand for November Room 01 rent'
                    : isHindi ? 'उदा. योगेश द्वारा गूगल पे से भुगतान' : 'e.g. Paid via Google Pay by Yogesh'
                }
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3 rounded-xl font-bold text-white shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 ${
                paymentMode === 'cash'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>
                {submitting
                  ? (isHindi ? 'प्रस्तुत हो रहा है...' : 'Submitting...')
                  : paymentMode === 'cash'
                  ? (isHindi ? 'सत्यापन हेतु नकद विवरण प्रस्तुत करें' : 'Submit Cash Payment for Verification')
                  : (isHindi ? 'सत्यापन हेतु भुगतान प्रस्तुत करें' : 'Submit Payment for Verification')}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
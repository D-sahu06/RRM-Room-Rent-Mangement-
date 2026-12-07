'use client';

import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import { X, CheckCircle2, AlertCircle, Phone, User, MessageSquare, Send, Sparkles } from 'lucide-react';

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedRoom: any | null;
  rooms: any[];
  property: any | null;
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  isOpen,
  onClose,
  selectedRoom,
  rooms,
  property
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [roomId, setRoomId] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (selectedRoom) {
      setRoomId(selectedRoom._id || '');
      setMessage(`Hi, I am interested in Room ${selectedRoom.roomNumber} (${selectedRoom.roomType}) at ${property?.name || 'Sahu Home'}. Please let me know when I can visit for a physical inspection.`);
    } else {
      setRoomId('');
      setMessage('');
    }
    setError(null);
    setSubmitted(false);
  }, [selectedRoom, isOpen, property]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please provide your full name');
      return;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      setError('Please provide a valid 10-digit phone number so the landlord can reach you');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.post('/public/enquiry', {
        name,
        phone,
        email: email || undefined,
        roomId: roomId || undefined,
        propertyId: property?._id,
        message
      });

      if (res.data?.success) {
        setSubmitted(true);
      } else {
        setError(res.data?.message || 'Failed to submit enquiry. Please try again.');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong while submitting your enquiry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white p-6 border-b border-slate-100 flex items-center justify-between z-10">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                Direct Landlord Contact
              </span>
            </div>
            <h3 className="text-xl font-bold text-navy-800">
              Enquire About a Room
            </h3>
            <p className="text-xs text-slate-500">
              {property?.name || 'Sahu Home'} • Kushwah Shree Nagar, Indore,
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {submitted ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-navy-800 mb-2">Enquiry Sent Successfully!</h4>
              <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto mb-6">
                Thank you, <strong className="text-slate-800">{name}</strong>. The property owner ({property?.ownerDisplayName || 'Dewansh Sahu'}) has received your enquiry and will contact you directly on <strong className="text-slate-800">{phone}</strong>.
              </p>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-left max-w-sm mx-auto mb-6 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Owner Contact:</span>
                  <span className="font-bold text-slate-800">{property?.ownerContact || '+91 '}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Location:</span>
                  <span className="font-medium text-slate-700">Kushwah Shree Nagar, Indore</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-navy-800 text-white hover:bg-navy-900 transition-colors"
              >
                Close Window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Your Full Name *
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Mobile / WhatsApp Number *
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* Room Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Room of Interest
                </label>
                <select
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800"
                >
                  <option value="">Any Available Room (General Enquiry)</option>
                  {rooms.map((r) => (
                    <option key={r._id} value={r._id}>
                      Room {r.roomNumber} ({r.roomType}) — ₹{r.monthlyRent}/mo [{r.status === 'vacant' ? 'Available' : 'Occupied'}]
                    </option>
                  ))}
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Message / Move-in Timeline
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="I am looking to move in around 1st of next month..."
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 leading-relaxed"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Sending Enquiry to Owner...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Direct Enquiry</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-slate-400 text-center">
                Your contact information is shared directly with the owner ({property?.ownerDisplayName || 'Dewansh Sahu'}) only. No spam.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

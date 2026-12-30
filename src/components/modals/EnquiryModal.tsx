import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import type { Enquiry, OnlineAdmission } from '../../types/portal';

export function EnquiryModal() {
  const {
    state,
    enquiryModalOpen,
    enquiryDefaultCourse,
    closeEnquiryModal,
    saveItem,
    showToast,
  } = usePortal();

  const [mode, setMode] = useState<'enquiry' | 'admission'>('enquiry');
  const [name, setName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [targetClass, setTargetClass] = useState('Class 10th JAC/CBSE');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (enquiryModalOpen) {
      setMessage(enquiryDefaultCourse ? `Interested in: ${enquiryDefaultCourse}` : '');
    }
  }, [enquiryModalOpen, enquiryDefaultCourse]);

  if (!enquiryModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      showToast('Please enter a valid 10-digit mobile number.', 'error');
      return;
    }

    if (mode === 'admission') {
      const admission: OnlineAdmission = {
        id: `oa-${Date.now()}`,
        studentName: name.trim(),
        fatherName: fatherName.trim() || 'Guardian',
        motherName: motherName.trim(),
        targetClass,
        section: 'A',
        gender,
        phone: cleanPhone,
        address: address.trim() || 'Panki, Palamu',
        submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        status: 'Pending',
      };
      saveItem('onlineAdmissions', admission);
      showToast('Online Admission application submitted! Our office will confirm Roll No shortly.');
    } else {
      const entry: Enquiry = {
        id: `e${Date.now()}`,
        name: name.trim(),
        phone: cleanPhone,
        targetClass,
        message: message.trim() || 'Demo / Scholarship registration',
        date: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        status: 'New',
      };
      saveItem('enquiries', entry);
      showToast('Registration received! GCC Panki office will contact you.');
    }

    setName('');
    setFatherName('');
    setMotherName('');
    setPhone('');
    setAddress('');
    setMessage('');
    closeEnquiryModal();
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative space-y-4 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={closeEnquiryModal}
          aria-label="Close registration modal"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        <div>
          <h3 className="text-lg font-extrabold text-slate-950">
            {mode === 'admission'
              ? `Online Admission (${state.onlineAdmissionConfig.session})`
              : 'Demo Class & Scholarship Registration'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {state.settings.schoolName} · Satyari Chowk, Panki
          </p>
        </div>

        {state.onlineAdmissionConfig.isOpen && (
          <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setMode('enquiry')}
              className={`py-2 rounded-lg font-bold transition-colors ${
                mode === 'enquiry'
                  ? 'bg-indigo-950 text-amber-300'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Demo / Enquiry
            </button>
            <button
              type="button"
              onClick={() => setMode('admission')}
              className={`py-2 rounded-lg font-bold transition-colors ${
                mode === 'admission'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Online Admission
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Student Name</label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter student name"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          {mode === 'admission' && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Father&apos;s Name
                  </label>
                  <input
                    required
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    placeholder="Father's name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mother&apos;s Name
                  </label>
                  <input
                    value={motherName}
                    onChange={(e) => setMotherName(e.target.value)}
                    placeholder="Mother's name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Address</label>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Village / Town"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Parent / Student Mobile Number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Class / Target Exam
            </label>
            <select
              value={targetClass}
              onChange={(e) => setTargetClass(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {state.classes.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {mode === 'enquiry' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Notes</label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold transition-colors"
          >
            {mode === 'admission' ? 'Submit Online Admission Form' : 'Confirm Registration'}
          </button>
        </form>
      </div>
    </div>
  );
}

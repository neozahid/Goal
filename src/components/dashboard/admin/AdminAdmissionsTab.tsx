import React, { useState } from 'react';
import {
  CheckCircle2,
  FileUp,
  MessageCircle,
  Sparkles,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import { MONTHS } from '../../../data/seedData';
import type { OnlineAdmission, Student } from '../../../types/portal';

interface ExtractedStudentRow {
  name: string;
  fatherName?: string;
  motherName?: string;
  batch?: string;
  section?: string;
  phone?: string;
  gender?: string;
  admissionNo?: string;
}

export function AdminAdmissionsTab() {
  const { state, saveItem, updateAdmissionConfig, showToast } = usePortal();

  // Manual online admission form
  const [studentName, setStudentName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [targetClass, setTargetClass] = useState(
    state.classes[2]?.name || 'Class 10th JAC/CBSE',
  );
  const [section, setSection] = useState('A');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  // AI Extractor state
  const [rawText, setRawText] = useState('');
  const [fileInfo, setFileInfo] = useState<{ name: string; mimeType: string; dataBase64: string } | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractedRows, setExtractedRows] = useState<ExtractedStudentRow[]>([]);

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitAdmission = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: OnlineAdmission = {
      id: `oa-${Date.now()}`,
      studentName: studentName.trim(),
      fatherName: fatherName.trim(),
      motherName: motherName.trim(),
      targetClass,
      section,
      gender,
      phone: phone.replace(/\D/g, ''),
      address: address.trim(),
      photoUrl: photoUrl || undefined,
      submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Pending',
    };
    saveItem('onlineAdmissions', entry);
    setStudentName('');
    setFatherName('');
    setMotherName('');
    setPhone('');
    setAddress('');
    setPhotoUrl('');
    showToast(`Added online admission application for ${entry.studentName}!`);
  };

  const handleApprove = (app: OnlineAdmission) => {
    const maxSuffix = state.students.reduce((max, s) => {
      const n = Number(s.id.split('-').pop() || '100');
      return Number.isFinite(n) && n > max ? n : max;
    }, 100);
    const newId = `GCC-2026-${maxSuffix + 1}`;
    const matchedClass = state.classes.find((c) => c.name === app.targetClass);
    const monthlyFee =
      matchedClass?.monthlyFee ||
      (app.targetClass.includes('12th')
        ? 1200
        : app.targetClass.includes('11th')
          ? 1100
          : app.targetClass.includes('6th')
            ? 600
            : 800);

    const feeMonths: Record<string, boolean> = {};
    MONTHS.forEach((m) => {
      feeMonths[m] = false;
    });

    const newStudent: Student = {
      id: newId,
      name: app.studentName,
      fatherName: app.fatherName,
      motherName: app.motherName,
      admissionNo: `ADM-2026-${maxSuffix + 1}`,
      batch: app.targetClass,
      section: app.section || 'A',
      gender: app.gender,
      session: state.onlineAdmissionConfig.session,
      status: 'Active',
      photoUrl: app.photoUrl,
      phone: app.phone,
      parentPhone: app.phone,
      password: 'student123',
      feeAmount: monthlyFee,
      feeMonths,
      attendance: 100,
      todayStatus: 'Present',
      attendanceLog: ['Online Admission Approved: Present'],
      examResults: [],
    };

    const smsMessage = `Namaste ${app.fatherName}, Congratulations! ${app.studentName}'s admission at ${state.settings.schoolName} (${app.targetClass}) is APPROVED. Roll No: ${newId}. 1-Month Fee: Rs.${monthlyFee} + Admission Fee: Rs.${state.onlineAdmissionConfig.admissionFee}. Portal Pass: student123.`;

    saveItem('students', newStudent);
    saveItem('onlineAdmissions', {
      ...app,
      status: 'Approved',
      assignedRollNo: newId,
      smsMessage,
    });
    showToast(`Approved ${app.studentName} as ${newId}!`);
  };

  const handleReject = (app: OnlineAdmission) => {
    saveItem('onlineAdmissions', { ...app, status: 'Rejected' });
    showToast(`Marked ${app.studentName}'s application as Rejected.`, 'info');
  };

  const handleExtractFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      setFileInfo({ name: file.name, mimeType: file.type || 'image/jpeg', dataBase64: base64 });
    };
    reader.readAsDataURL(file);
  };

  const handleRunAiExtract = async () => {
    if (!rawText.trim() && !fileInfo) {
      showToast('Upload a PDF/photo or paste register text first.', 'error');
      return;
    }
    try {
      setExtracting(true);
      const res = await fetch('/api/ai/extract-students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: rawText.trim() || undefined,
          mimeType: fileInfo?.mimeType,
          dataBase64: fileInfo?.dataBase64,
        }),
      });
      const data = (await res.json()) as { students?: ExtractedStudentRow[]; error?: string };
      if (!res.ok) {
        showToast(data.error || 'AI extraction failed.', 'error');
        return;
      }
      const rows = Array.isArray(data.students) ? data.students : [];
      setExtractedRows(rows);
      showToast(`Extracted ${rows.length} student row(s)! Review and click Import.`);
    } catch {
      showToast('Network error while calling AI extractor.', 'error');
    } finally {
      setExtracting(false);
    }
  };

  const handleImportExtracted = () => {
    if (extractedRows.length === 0) return;
    let nextSuffix = state.students.reduce((max, s) => {
      const n = Number(s.id.split('-').pop() || '100');
      return Number.isFinite(n) && n > max ? n : max;
    }, 100);

    extractedRows.forEach((row) => {
      if (!row.name?.trim()) return;
      nextSuffix += 1;
      const newId = `GCC-2026-${nextSuffix}`;
      const feeMonths: Record<string, boolean> = {};
      MONTHS.forEach((m) => {
        feeMonths[m] = false;
      });
      const batch = row.batch?.trim() || 'Class 10th JAC/CBSE';
      const stu: Student = {
        id: newId,
        name: row.name.trim(),
        fatherName: row.fatherName?.trim() || 'Guardian',
        motherName: row.motherName?.trim(),
        admissionNo: row.admissionNo?.trim() || `ADM-2026-${nextSuffix}`,
        batch,
        section: row.section?.trim() || 'A',
        gender:
          row.gender?.toLowerCase().startsWith('f')
            ? 'Female'
            : row.gender?.toLowerCase().startsWith('m')
              ? 'Male'
              : undefined,
        session: state.settings.defaultSession,
        status: 'Active',
        phone: (row.phone || '9876543210').replace(/\D/g, '') || '9876543210',
        parentPhone: (row.phone || '9876543210').replace(/\D/g, '') || '9876543210',
        password: 'student123',
        feeAmount: batch.includes('12th')
          ? 1200
          : batch.includes('11th')
            ? 1100
            : batch.includes('6th')
              ? 600
              : 800,
        feeMonths,
        attendance: 100,
        todayStatus: 'Present',
        attendanceLog: ['Imported via AI Extractor'],
        examResults: [],
      };
      saveItem('students', stu);
    });

    showToast(`Imported ${extractedRows.length} student(s) into Students ERP!`);
    setExtractedRows([]);
    setRawText('');
    setFileInfo(null);
  };

  return (
    <div className="space-y-6">
      {/* Admission Open/Close Config */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <h3 className="font-extrabold text-base text-slate-950">
            Online Admissions Control &amp; Queue
          </h3>
          <p className="text-slate-500">
            Approve online applications to automatically assign Roll No, create Student ERP profile, and send WhatsApp confirmation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            value={state.onlineAdmissionConfig.session}
            onChange={(e) => updateAdmissionConfig({ session: e.target.value })}
            className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono font-bold"
            aria-label="Admission session"
          />
          <label className="inline-flex items-center gap-1.5 font-bold text-slate-700">
            <span>Fee ₹</span>
            <input
              type="number"
              value={state.onlineAdmissionConfig.admissionFee}
              onChange={(e) => updateAdmissionConfig({ admissionFee: Number(e.target.value) })}
              className="w-20 px-2 py-1.5 rounded-lg border border-slate-300 font-mono"
            />
          </label>
          <button
            type="button"
            onClick={() => updateAdmissionConfig({ isOpen: !state.onlineAdmissionConfig.isOpen })}
            className={`px-3.5 py-2 rounded-xl font-extrabold transition-colors ${
              state.onlineAdmissionConfig.isOpen
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-200 text-slate-800'
            }`}
          >
            {state.onlineAdmissionConfig.isOpen ? 'Admissions OPEN' : 'Admissions CLOSED'}
          </button>
        </div>
      </div>

      {/* Applications Queue + New Entry */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h4 className="font-extrabold text-base text-slate-950">
            Applications Queue ({state.onlineAdmissions.length})
          </h4>
          <div className="space-y-3">
            {state.onlineAdmissions.map((app) => {
              const waPhone = `91${(app.phone || '').replace(/\D/g, '').slice(-10)}`;
              return (
                <div
                  key={app.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      {app.photoUrl && (
                        <img
                          src={app.photoUrl}
                          alt={app.studentName}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-300"
                        />
                      )}
                      <div>
                        <div className="font-extrabold text-sm text-slate-950">
                          {app.studentName}
                        </div>
                        <div className="text-slate-600">
                          F: {app.fatherName} · M: {app.motherName || '—'} · {app.gender}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {app.targetClass} (Sec {app.section}) · Ph: {app.phone}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg font-extrabold text-[11px] ${
                        app.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : app.status === 'Rejected'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  {app.address && <div className="text-slate-600">Address: {app.address}</div>}

                  {app.assignedRollNo && (
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
                      <div>
                        Assigned Roll No: <strong className="font-mono">{app.assignedRollNo}</strong>
                      </div>
                      {app.smsMessage && <div className="text-[11px]">{app.smsMessage}</div>}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-slate-400">{app.submittedAt}</span>
                    <div className="flex flex-wrap gap-2">
                      {app.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApprove(app)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve &amp; Admit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(app)}
                            className="px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-red-700 font-bold inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                      {app.smsMessage && (
                        <a
                          href={`https://wa.me/${waPhone}?text=${encodeURIComponent(app.smsMessage)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-indigo-950 text-amber-300 font-bold inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Send WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Manual / Walk-In Admission Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h4 className="font-extrabold text-base text-slate-950 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-indigo-950" />
            <span>Submit Online Admission Form</span>
          </h4>
          <form onSubmit={handleSubmitAdmission} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Student Name *"
                className="px-3 py-2 rounded-xl border border-slate-300 col-span-2"
              />
              <input
                required
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder="Father's Name *"
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <input
                value={motherName}
                onChange={(e) => setMotherName(e.target.value)}
                placeholder="Mother's Name"
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <select
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white col-span-2"
              >
                {state.classes.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="Section"
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Parent Mobile (10 digits) *"
                className="px-3 py-2 rounded-xl border border-slate-300 font-mono col-span-2"
              />
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Village / Town / Address"
                className="px-3 py-2 rounded-xl border border-slate-300 col-span-2"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-600">Student Photo (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                className="block w-full text-[11px] text-slate-600"
              />
              {photoUrl && (
                <img
                  src={photoUrl}
                  alt="Preview"
                  className="w-14 h-14 rounded-xl object-cover border border-slate-300 mt-1"
                />
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-950 hover:bg-red-600 text-white font-extrabold transition-colors"
            >
              Add to Admission Queue
            </button>
          </form>
        </div>
      </div>

      {/* AI PDF / Photo Register Extractor */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-extrabold text-base text-slate-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>AI Student Register / PDF / Photo Extractor</span>
            </h4>
            <p className="text-xs text-slate-500">
              Upload a photo of a handwritten register, admission PDF, or paste WhatsApp lists to extract structured students instantly.
            </p>
          </div>
          {extractedRows.length > 0 && (
            <button
              type="button"
              onClick={handleImportExtracted}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
            >
              Import {extractedRows.length} Student(s) to ERP
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2">
            <label className="block font-bold text-slate-700">
              Upload Register Image or PDF
            </label>
            <label className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-indigo-950 cursor-pointer bg-slate-50 text-slate-700 font-bold">
              <FileUp className="w-4 h-4" />
              <span>{fileInfo ? `Selected: ${fileInfo.name}` : 'Choose PDF / JPG / PNG'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,application/pdf"
                className="sr-only"
                onChange={(e) => handleExtractFile(e.target.files?.[0])}
              />
            </label>
          </div>
          <div className="space-y-2">
            <label className="block font-bold text-slate-700">
              Or Paste Raw Student List Text
            </label>
            <textarea
              rows={3}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="e.g. 1. Rahul Verma S/o Mohan Verma, 10th, 9876501122&#10;2. Priya Singh D/o Rajesh Singh, 12th PCM, 9122334455"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleRunAiExtract}
          disabled={extracting}
          className="px-5 py-2.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-amber-300 text-xs font-extrabold inline-flex items-center gap-2 disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          <span>{extracting ? 'Extracting with AI...' : 'Extract Students'}</span>
        </button>

        {extractedRows.length > 0 && (
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="p-2 border border-slate-200">Name</th>
                  <th className="p-2 border border-slate-200">Father</th>
                  <th className="p-2 border border-slate-200">Batch</th>
                  <th className="p-2 border border-slate-200">Sec</th>
                  <th className="p-2 border border-slate-200">Phone</th>
                </tr>
              </thead>
              <tbody>
                {extractedRows.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="p-2 border border-slate-200 font-bold">{r.name}</td>
                    <td className="p-2 border border-slate-200">{r.fatherName || '—'}</td>
                    <td className="p-2 border border-slate-200">{r.batch || '—'}</td>
                    <td className="p-2 border border-slate-200">{r.section || 'A'}</td>
                    <td className="p-2 border border-slate-200 font-mono">{r.phone || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

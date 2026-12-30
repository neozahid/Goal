import React, { useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import {
  Download,
  FileImage,
  Plus,
  Printer,
  Save,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import { computeGrade } from '../../../data/seedData';
import type { ReportCardRecord, ReportCardSubject } from '../../../types/portal';
import { GccLogo } from '../../common/GccLogo';

function createEmptyDraft(defaultSession: string, defaultExam: string): ReportCardRecord {
  return {
    id: `rc-${Date.now()}`,
    studentId: '',
    studentName: '',
    className: 'Class 10th JAC/CBSE',
    section: 'Morning',
    admissionNo: '',
    rollNo: '',
    fatherName: '',
    motherName: '',
    session: defaultSession,
    examName: defaultExam,
    examDate: new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    subjects: [
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 90, remarks: 'Excellent' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 88, remarks: 'Very Good' },
      { name: 'English', maxMarks: 100, obtainedMarks: 85, remarks: 'Good' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 89, remarks: 'Very Good' },
    ],
    totalMax: 400,
    totalObtained: 352,
    percentage: 88,
    grade: 'A',
    status: 'Pass',
    rank: '',
    batchTiming: '6:30 AM – 8:30 AM',
    regularity: 'Regular',
    testPerformance: 'Very Good',
    conceptClarity: 'Good',
    doubtParticipation: 'Active',
    presentation: 'Neat Copy Work',
    attendance: '92% (Regular)',
    homeWork: 'Regular',
    parentFeedback: 'Satisfied',
    improvementTarget: 'Daily revision of formulas & weekly test practice.',
    teacherRemarks: 'Shows consistent focus in tuition classes and regular homework discipline.',
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export function AdminReportCardMakerTab() {
  const { state, saveItem, deleteItem, showToast } = usePortal();
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [exporting, setExporting] = useState<'pdf' | 'png' | null>(null);

  const [draft, setDraft] = useState<ReportCardRecord>(() =>
    state.reportCards[0]
      ? { ...state.reportCards[0], subjects: state.reportCards[0].subjects.map((s) => ({ ...s })) }
      : createEmptyDraft(state.settings.defaultSession, state.settings.defaultExam),
  );

  const computed = useMemo(() => {
    const totalMax = draft.subjects.reduce((acc, s) => acc + (Number(s.maxMarks) || 0), 0);
    const totalObtained = draft.subjects.reduce(
      (acc, s) => acc + (Number(s.obtainedMarks) || 0),
      0,
    );
    const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 1000) / 10 : 0;
    const grade = computeGrade(percentage);
    const passPct = state.settings.passPercentage || 33;
    const status: 'Pass' | 'Fail' = percentage >= passPct ? 'Pass' : 'Fail';
    return { totalMax, totalObtained, percentage, grade, status };
  }, [draft.subjects, state.settings.passPercentage]);

  const loadFromStudent = (studentId: string) => {
    const stu = state.students.find((s) => s.id === studentId);
    if (!stu) return;
    const latestExam = stu.examResults[0];
    const subjects: ReportCardSubject[] = latestExam
      ? latestExam.subjects.map((sub) => ({
          name: sub.subject,
          maxMarks: sub.maxMarks,
          obtainedMarks: sub.obtained,
          remarks:
            sub.maxMarks > 0 && sub.obtained / sub.maxMarks >= 0.85
              ? 'Excellent'
              : sub.maxMarks > 0 && sub.obtained / sub.maxMarks >= 0.65
                ? 'Good'
                : 'Needs Focus',
        }))
      : [
          { name: 'Mathematics', maxMarks: 100, obtainedMarks: 0, remarks: '' },
          { name: 'Science', maxMarks: 100, obtainedMarks: 0, remarks: '' },
          { name: 'English', maxMarks: 100, obtainedMarks: 0, remarks: '' },
        ];

    setDraft((prev) => ({
      ...prev,
      id: `rc-${stu.id}-${Date.now()}`,
      studentId: stu.id,
      studentName: stu.name,
      className: stu.batch,
      section: stu.section || 'Morning',
      admissionNo: stu.admissionNo || `REG-${stu.id.replace('GCC-', '')}`,
      rollNo: stu.id,
      fatherName: stu.fatherName,
      motherName: stu.motherName || '',
      session: stu.session || state.settings.defaultSession,
      examName: latestExam?.examName || state.settings.defaultExam,
      examDate: latestExam?.examDate || prev.examDate,
      attendance: `${stu.attendance}%`,
      subjects,
    }));
    showToast(`Loaded ${stu.name}'s profile and latest test marks.`);
  };

  const updateSubject = (idx: number, patch: Partial<ReportCardSubject>) => {
    setDraft((prev) => ({
      ...prev,
      subjects: prev.subjects.map((sub, i) => (i === idx ? { ...sub, ...patch } : sub)),
    }));
  };

  const addSubject = () => {
    setDraft((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { name: 'Subject', maxMarks: 100, obtainedMarks: 0, remarks: '' }],
    }));
  };

  const removeSubject = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = () => {
    if (!draft.studentName.trim()) {
      showToast('Please enter student name before saving.', 'error');
      return;
    }
    const record: ReportCardRecord = {
      ...draft,
      ...computed,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    saveItem('reportCards', record);
    showToast(`Saved Tuition Progress Report for ${record.studentName}!`);
  };

  const capturePng = async (): Promise<string | null> => {
    if (!previewRef.current) return null;
    return toPng(previewRef.current, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
    });
  };

  const handleDownloadPng = async () => {
    try {
      setExporting('png');
      const dataUrl = await capturePng();
      if (!dataUrl) return;
      const a = document.createElement('a');
      a.href = dataUrl;
      const slug = (draft.studentName || 'student').replace(/\s+/g, '_');
      a.download = `Tuition_ReportCard_${slug}.png`;
      a.click();
      showToast('Downloaded Tuition Report Card PNG!');
    } catch {
      showToast('Failed to export PNG. Please try again.', 'error');
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setExporting('pdf');
      const dataUrl = await capturePng();
      if (!dataUrl) return;
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const img = new Image();
      img.src = dataUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load failed'));
      });
      const margin = 8;
      const usableW = pdfWidth - margin * 2;
      const ratio = img.height / img.width;
      const renderH = Math.min(pdfHeight - margin * 2, usableW * ratio);
      const renderW = renderH / ratio;
      const offsetX = (pdfWidth - renderW) / 2;
      pdf.addImage(dataUrl, 'PNG', offsetX, margin, renderW, renderH);
      const slug = (draft.studentName || 'student').replace(/\s+/g, '_');
      pdf.save(`Tuition_ReportCard_${slug}.pdf`);
      showToast('Downloaded official A4 Tuition Report Card PDF!');
    } catch {
      showToast('Failed to export PDF. Please try again.', 'error');
    } finally {
      setExporting(null);
    }
  };

  const handlePrintPreview = () => {
    if (!previewRef.current) return;
    const printArea = document.getElementById('print-area');
    if (printArea) {
      printArea.innerHTML = previewRef.current.outerHTML;
      window.print();
    } else {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-lg text-slate-950">
            Tuition Progress Report Card Maker
          </h3>
          <p className="text-xs text-slate-500">
            Create printable parent progress reports with test marks, regularity, homework, doubt-solving, and mentor remarks (PDF / PNG / Print).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setDraft(createEmptyDraft(state.settings.defaultSession, state.settings.defaultExam))
            }
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
          >
            New Blank
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-3.5 py-2 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Card</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exporting !== null}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <FileImage className="w-3.5 h-3.5" />
            <span>{exporting === 'png' ? 'Exporting...' : 'PNG'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={exporting !== null}
            className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exporting === 'pdf' ? 'Building PDF...' : 'PDF (A4)'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrintPreview}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Editor Panel */}
        <div className="xl:col-span-5 space-y-4">
          {/* Quick Load */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
            <label className="block font-extrabold text-slate-900">
              Autofill From Enrolled Student
            </label>
            <select
              value=""
              onChange={(e) => loadFromStudent(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
            >
              <option value="">-- Select Student to Autofill --</option>
              {state.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name} ({s.batch})
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Student Name</label>
                <input
                  value={draft.studentName}
                  onChange={(e) => setDraft({ ...draft, studentName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Roll No</label>
                <input
                  value={draft.rollNo}
                  onChange={(e) => setDraft({ ...draft, rollNo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Father&apos;s / Guardian Name</label>
                <input
                  value={draft.fatherName}
                  onChange={(e) => setDraft({ ...draft, fatherName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Registration No</label>
                <input
                  value={draft.admissionNo}
                  onChange={(e) => setDraft({ ...draft, admissionNo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Class / Tuition Batch</label>
                <input
                  value={draft.className}
                  onChange={(e) => setDraft({ ...draft, className: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Batch Group / Slot</label>
                <input
                  value={draft.section}
                  onChange={(e) => setDraft({ ...draft, section: e.target.value })}
                  placeholder="Morning / Evening"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Session</label>
                <input
                  value={draft.session}
                  onChange={(e) => setDraft({ ...draft, session: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Batch Timing</label>
                <input
                  value={draft.batchTiming || ''}
                  onChange={(e) => setDraft({ ...draft, batchTiming: e.target.value })}
                  placeholder="6:30 AM – 8:30 AM"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-bold text-slate-600 mb-1">Test / Exam Name</label>
                <input
                  value={draft.examName}
                  onChange={(e) => setDraft({ ...draft, examName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Test Date</label>
                <input
                  value={draft.examDate}
                  onChange={(e) => setDraft({ ...draft, examDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Batch Rank</label>
                <input
                  value={draft.rank || ''}
                  onChange={(e) => setDraft({ ...draft, rank: e.target.value })}
                  placeholder="e.g. 1st in Batch"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>
          </div>

          {/* Subjects Marks Editor */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-slate-900">Tuition Subjects &amp; Test Marks</h4>
              <button
                type="button"
                onClick={addSubject}
                className="px-2.5 py-1 rounded-lg bg-indigo-950 text-amber-300 font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>Add</span>
              </button>
            </div>
            <div className="space-y-2">
              {draft.subjects.map((sub, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                  <input
                    value={sub.name}
                    onChange={(e) => updateSubject(idx, { name: e.target.value })}
                    placeholder="Subject"
                    className="col-span-4 px-2 py-1.5 rounded-lg border border-slate-300"
                  />
                  <input
                    type="number"
                    value={sub.maxMarks}
                    onChange={(e) => updateSubject(idx, { maxMarks: Number(e.target.value) })}
                    placeholder="Max"
                    className="col-span-2 px-2 py-1.5 rounded-lg border border-slate-300 font-mono text-right"
                  />
                  <input
                    type="number"
                    value={sub.obtainedMarks}
                    onChange={(e) => updateSubject(idx, { obtainedMarks: Number(e.target.value) })}
                    placeholder="Obt"
                    className="col-span-2 px-2 py-1.5 rounded-lg border border-slate-300 font-mono text-right"
                  />
                  <input
                    value={sub.remarks || ''}
                    onChange={(e) => updateSubject(idx, { remarks: e.target.value })}
                    placeholder="Remarks"
                    className="col-span-3 px-2 py-1.5 rounded-lg border border-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() => removeSubject(idx)}
                    aria-label="Remove subject"
                    className="col-span-1 text-red-600 flex justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Tuition Progress & Study Habits */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
            <h4 className="font-extrabold text-slate-900">
              Tuition Progress &amp; Study Habits
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                ['attendance', 'Attendance %'],
                ['regularity', 'Regularity'],
                ['homeWork', 'Homework Check'],
                ['testPerformance', 'Weekly Test'],
                ['conceptClarity', 'Concept Clarity'],
                ['doubtParticipation', 'Doubt Solving'],
                ['presentation', 'Copy / Writing'],
                ['parentFeedback', 'Parent Feedback'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="block font-bold text-slate-600 mb-1">{label}</label>
                  <input
                    value={(draft as unknown as Record<string, string>)[key] || ''}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
                  />
                </div>
              ))}
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Next Focus / Improvement Target</label>
              <input
                value={draft.improvementTarget || ''}
                onChange={(e) => setDraft({ ...draft, improvementTarget: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Teacher / Director Remarks</label>
              <textarea
                rows={2}
                value={draft.teacherRemarks || ''}
                onChange={(e) => setDraft({ ...draft, teacherRemarks: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>
        </div>

        {/* Live Official Tuition Report Card Preview */}
        <div className="xl:col-span-7 space-y-4">
          <div className="overflow-x-auto bg-slate-200/70 p-3 sm:p-5 rounded-2xl">
            <div
              ref={previewRef}
              className="bg-white text-slate-900 mx-auto max-w-[740px] border-[6px] border-double border-indigo-950 p-6 sm:p-8 shadow-lg space-y-5"
            >
              {/* Official Header */}
              <div className="flex items-center justify-between gap-4 border-b-2 border-indigo-950 pb-4">
                <GccLogo size={68} />
                <div className="text-center flex-1">
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700">
                    Academic Tuition Progress Report · {state.settings.affiliationNo}
                  </div>
                  <h2 className="font-serif-official text-xl sm:text-2xl font-extrabold text-indigo-950 leading-tight mt-0.5">
                    {state.settings.schoolName}
                  </h2>
                  <p className="text-xs font-hindi font-bold text-amber-700">
                    {state.settings.motto}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {state.settings.address} · Ph: {state.settings.phone}
                  </p>
                </div>
                <div className="w-16 text-right text-[10px] font-bold text-indigo-950 leading-tight">
                  <div className="border border-indigo-950 rounded-lg px-2 py-1 text-center">
                    <div>SESSION</div>
                    <div className="font-mono text-xs">{draft.session}</div>
                  </div>
                </div>
              </div>

              {/* Exam Banner */}
              <div className="bg-indigo-950 text-amber-300 text-center py-2 px-4 rounded-lg">
                <div className="font-serif-official font-bold text-sm sm:text-base tracking-wide">
                  {draft.examName}
                </div>
                <div className="text-[10px] text-indigo-100">
                  Test Date: {draft.examDate} · Batch Timing: {draft.batchTiming || 'Regular Batch'}
                </div>
              </div>

              {/* Student Particulars Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-xs border border-slate-300 rounded-lg p-3.5 bg-slate-50/70">
                <div>
                  <span className="text-slate-500">Student Name:</span>{' '}
                  <strong className="text-slate-950">{draft.studentName || '—'}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Roll No:</span>{' '}
                  <strong className="font-mono">{draft.rollNo || '—'}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Reg. No:</span>{' '}
                  <strong className="font-mono">{draft.admissionNo || '—'}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Guardian:</span>{' '}
                  <strong>{draft.fatherName || '—'}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Tuition Batch:</span>{' '}
                  <strong>{draft.className}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Group:</span>{' '}
                  <strong>{draft.section}</strong>
                </div>
              </div>

              {/* Marks Table */}
              <table className="w-full text-xs border-collapse tabular-nums">
                <thead>
                  <tr className="bg-indigo-950 text-white">
                    <th className="p-2 border border-indigo-950 text-left">Subject</th>
                    <th className="p-2 border border-indigo-950 text-right w-20">Max Marks</th>
                    <th className="p-2 border border-indigo-950 text-right w-24">Obtained</th>
                    <th className="p-2 border border-indigo-950 text-right w-16">%</th>
                    <th className="p-2 border border-indigo-950 text-left w-32">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {draft.subjects.map((sub, i) => {
                    const pct =
                      sub.maxMarks > 0 ? Math.round((sub.obtainedMarks / sub.maxMarks) * 100) : 0;
                    return (
                      <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        <td className="p-2 border border-slate-300 font-bold">{sub.name}</td>
                        <td className="p-2 border border-slate-300 text-right">{sub.maxMarks}</td>
                        <td className="p-2 border border-slate-300 text-right font-bold">
                          {sub.obtainedMarks}
                        </td>
                        <td className="p-2 border border-slate-300 text-right">{pct}%</td>
                        <td className="p-2 border border-slate-300 text-slate-700">
                          {sub.remarks || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-amber-50 font-extrabold text-indigo-950">
                    <td className="p-2 border border-slate-300">GRAND TOTAL</td>
                    <td className="p-2 border border-slate-300 text-right">{computed.totalMax}</td>
                    <td className="p-2 border border-slate-300 text-right">
                      {computed.totalObtained}
                    </td>
                    <td className="p-2 border border-slate-300 text-right">
                      {computed.percentage}%
                    </td>
                    <td className="p-2 border border-slate-300">
                      Grade: {computed.grade} · {computed.status.toUpperCase()}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* Summary Strip */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs tabular-nums">
                <div className="border border-slate-300 rounded-lg p-2">
                  <div className="text-[10px] text-slate-500 uppercase">Percentage</div>
                  <div className="text-base font-extrabold text-indigo-950">
                    {computed.percentage}%
                  </div>
                </div>
                <div className="border border-slate-300 rounded-lg p-2">
                  <div className="text-[10px] text-slate-500 uppercase">Grade</div>
                  <div className="text-base font-extrabold text-amber-700">{computed.grade}</div>
                </div>
                <div className="border border-slate-300 rounded-lg p-2">
                  <div className="text-[10px] text-slate-500 uppercase">Result</div>
                  <div
                    className={`text-base font-extrabold ${
                      computed.status === 'Pass' ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {computed.status}
                  </div>
                </div>
                <div className="border border-slate-300 rounded-lg p-2">
                  <div className="text-[10px] text-slate-500 uppercase">Rank</div>
                  <div className="text-sm font-extrabold text-indigo-950">
                    {draft.rank || '—'}
                  </div>
                </div>
              </div>

              {/* Tuition Progress & Study Habits */}
              <div className="border border-slate-300 rounded-lg overflow-hidden text-[11px]">
                <div className="bg-slate-100 px-3 py-1.5 font-extrabold text-indigo-950 border-b border-slate-300">
                  Tuition Progress &amp; Study Habits
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 p-3">
                  <div>Attendance: <strong>{draft.attendance || '—'}</strong></div>
                  <div>Regularity: <strong>{draft.regularity || '—'}</strong></div>
                  <div>Homework: <strong>{draft.homeWork || '—'}</strong></div>
                  <div>Test Performance: <strong>{draft.testPerformance || '—'}</strong></div>
                  <div>Concept Clarity: <strong>{draft.conceptClarity || '—'}</strong></div>
                  <div>Doubt Participation: <strong>{draft.doubtParticipation || '—'}</strong></div>
                  <div>Presentation: <strong>{draft.presentation || '—'}</strong></div>
                  <div>Parent Connect: <strong>{draft.parentFeedback || '—'}</strong></div>
                  <div>Batch Timing: <strong>{draft.batchTiming || '—'}</strong></div>
                </div>
                {draft.improvementTarget && (
                  <div className="px-3 py-1.5 bg-amber-50/70 border-t border-slate-200 text-indigo-950">
                    <strong>Next Focus Target:</strong> {draft.improvementTarget}
                  </div>
                )}
              </div>

              {/* Teacher Remarks & Grading Scale */}
              <div className="text-xs border border-slate-300 rounded-lg p-3 bg-slate-50">
                <strong>Mentor&apos;s Remark:</strong> {draft.teacherRemarks || '—'}
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-3 gap-6 pt-8 text-center text-[11px] font-bold text-slate-700">
                <div className="border-t border-slate-400 pt-1.5">Class Teacher</div>
                <div className="border-t border-slate-400 pt-1.5">Parent / Guardian</div>
                <div className="border-t border-slate-400 pt-1.5">
                  Director ({state.settings.shortName})
                </div>
              </div>

              <div className="text-[10px] text-center text-slate-500 border-t border-slate-200 pt-2">
                Grading Scale: A+ (90–100%) · A (80–89%) · B+ (70–79%) · B (60–69%) · C (45–59%) · D (&lt;45%) · Pass ≥ {state.settings.passPercentage}%
              </div>
            </div>
          </div>

          {/* Saved Report Cards Archive */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-sm text-slate-950">
              Saved Report Cards ({state.reportCards.length})
            </h4>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {state.reportCards.map((rc) => (
                <div
                  key={rc.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-950 truncate">{rc.studentName}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {rc.examName} · <strong>{rc.percentage}% ({rc.grade})</strong>
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({ ...rc, subjects: rc.subjects.map((s) => ({ ...s })) })
                      }
                      className="px-2.5 py-1 rounded-lg bg-indigo-950 text-amber-300 font-bold"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteItem('reportCards', rc.id);
                        showToast('Deleted saved report card.', 'info');
                      }}
                      className="p-1 text-red-600"
                      aria-label="Delete report card"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

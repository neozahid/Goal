import React, { useMemo, useState } from 'react';
import { Award, IdCard, Printer } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';

export function AdminCertificatesTab() {
  const { state, triggerPrint, showToast } = usePortal();

  const [studentId, setStudentId] = useState(state.students[0]?.id || '');
  const [certType, setCertType] = useState<
    'Merit Certificate' | 'Bonafide Certificate' | 'Character Certificate'
  >('Merit Certificate');
  const [citation, setCitation] = useState(
    'For securing top academic excellence and disciplined performance in the GCC Monthly Mega Test Series (Session 2026).',
  );
  const [issueDate, setIssueDate] = useState(
    new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
  );

  // Bulk Batch Print Center
  const [bulkBatch, setBulkBatch] = useState('Class 10th JAC/CBSE');
  const [bulkExamTitle, setBulkExamTitle] = useState('GCC Monthly Mega Test (Dec 2026)');

  const batches = useMemo(
    () => Array.from(new Set(state.students.map((s) => s.batch))),
    [state.students],
  );

  const selectedStudents = useMemo(
    () =>
      bulkBatch === 'all'
        ? state.students
        : state.students.filter((s) => s.batch === bulkBatch),
    [bulkBatch, state.students],
  );

  const handlePrintCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = state.students.find((s) => s.id === studentId);
    if (!stu) {
      showToast('Select a student first!', 'error');
      return;
    }
    triggerPrint({
      kind: 'certificate',
      student: stu,
      certType,
      citation: citation.trim(),
      issueDate: issueDate.trim(),
    });
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Official Certificate Generator */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-600" />
          <div>
            <h3 className="font-extrabold text-base text-slate-950">
              Official Certificate Generator
            </h3>
            <p className="text-xs text-slate-500">
              Generate printable Merit, Bonafide, or Character Certificates with QR verification.
            </p>
          </div>
        </div>

        <form onSubmit={handlePrintCertificate} className="space-y-3 text-xs">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Student</label>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Certificate Type</label>
              <select
                value={certType}
                onChange={(e) => {
                  const val = e.target.value as
                    | 'Merit Certificate'
                    | 'Bonafide Certificate'
                    | 'Character Certificate';
                  setCertType(val);
                  if (val === 'Bonafide Certificate') {
                    setCitation(
                      'This is to certify that the above-named student is a bonafide regular classroom student of Goal Coaching Centre, Panki for Session 2026.',
                    );
                  } else if (val === 'Character Certificate') {
                    setCitation(
                      'During the academic tenure at Goal Coaching Centre (GCC Panki), the student demonstrated exemplary conduct, regularity, and moral character.',
                    );
                  } else {
                    setCitation(
                      'For securing top academic excellence and disciplined performance in the GCC Monthly Mega Test Series (Session 2026).',
                    );
                  }
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                <option value="Merit Certificate">Merit Certificate</option>
                <option value="Bonafide Certificate">Bonafide Certificate</option>
                <option value="Character Certificate">Character Certificate</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Citation / Text</label>
            <textarea
              required
              rows={3}
              value={citation}
              onChange={(e) => setCitation(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Issue Date</label>
            <input
              required
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-indigo-950 hover:bg-red-600 text-white font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Official Certificate (PDF)</span>
          </button>
        </form>
      </div>

      {/* Bulk Batch Print Center */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-2">
          <IdCard className="w-5 h-5 text-red-600" />
          <div>
            <h3 className="font-extrabold text-base text-slate-950">
              Bulk Batch ID Cards &amp; Admit Cards
            </h3>
            <p className="text-xs text-slate-500">
              Print QR-enabled ID cards or exam admit cards for an entire batch in one click.
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Target Batch</label>
            <select
              value={bulkBatch}
              onChange={(e) => setBulkBatch(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
            >
              <option value="all">All Batches ({state.students.length} Students)</option>
              {batches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Exam Title (for Bulk Admit Cards)
            </label>
            <input
              value={bulkExamTitle}
              onChange={(e) => setBulkExamTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 tabular-nums">
            Ready to generate print layout for{' '}
            <strong className="text-slate-950">{selectedStudents.length}</strong> students in{' '}
            <strong>{bulkBatch === 'all' ? 'All Batches' : bulkBatch}</strong>.
          </div>

          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              disabled={selectedStudents.length === 0}
              onClick={() =>
                triggerPrint({
                  kind: 'bulk-id-cards',
                  students: selectedStudents,
                  batchLabel: bulkBatch === 'all' ? 'All Batches' : bulkBatch,
                })
              }
              className="py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-50 text-white font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Batch ID Cards</span>
            </button>

            <button
              type="button"
              disabled={selectedStudents.length === 0}
              onClick={() =>
                triggerPrint({
                  kind: 'bulk-admit-cards',
                  students: selectedStudents,
                  batchLabel: bulkBatch === 'all' ? 'All Batches' : bulkBatch,
                  examTitle: bulkExamTitle.trim() || 'GCC Monthly Mega Test',
                })
              }
              className="py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Batch Admit Cards</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

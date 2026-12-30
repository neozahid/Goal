import React from 'react';
import { usePortal } from '../../context/PortalContext';
import { computeBatchRank, getLatestResult } from '../../utils/portalHelpers';
import { GccLogo } from '../common/GccLogo';
import { QrCodeBox } from '../common/QrCodeBox';

export function PrintDocument() {
  const { state, printJob } = usePortal();
  if (!printJob) return <div id="print-area" />;

  if (printJob.kind === 'id-card') {
    const s = printJob.student;
    return (
      <div id="print-area">
        <div className="max-w-md mx-auto border-2 border-slate-950 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-300">
            <GccLogo size={48} />
            <div>
              <h1 className="text-lg font-extrabold">{state.settings.schoolName.toUpperCase()}</h1>
              <p className="text-xs">Academic Tuition Centre · {state.settings.address}</p>
              <p className="text-[11px] font-mono">Office Ph: +91 {state.settings.phone}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1 text-sm">
              <div className="text-xs font-bold text-indigo-900">STUDENT IDENTITY CARD</div>
              <div className="text-lg font-extrabold">{s.name}</div>
              <div>Father: {s.fatherName}</div>
              <div>Batch: {s.batch}</div>
              <div className="font-mono font-bold">Roll No: {s.id}</div>
              <div className="font-mono">Mobile: {s.phone}</div>
            </div>
            <QrCodeBox value={s.id} size={96} />
          </div>
          <div className="pt-4 border-t border-slate-300 flex justify-between text-xs">
            <span>Session 2026</span>
            <span className="font-bold">Director Signature (Md Jamshed Sir)</span>
          </div>
        </div>
      </div>
    );
  }

  if (printJob.kind === 'fee-receipt') {
    const s = printJob.student;
    return (
      <div id="print-area">
        <div className="max-w-xl mx-auto border-2 border-slate-950 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-300 pb-3">
            <div className="flex items-center gap-3">
              <GccLogo size={46} />
              <div>
                <h1 className="text-lg font-extrabold">{state.settings.schoolName.toUpperCase()}</h1>
                <p className="text-xs">Academic Tuition Fee Receipt · {state.settings.address}</p>
                <p className="text-[11px] font-mono">Office Ph: +91 {state.settings.phone}</p>
              </div>
            </div>
            <div className="text-xs font-mono text-right">
              <div>Receipt No: GCC-{s.id.slice(-3)}-{printJob.month.toUpperCase()}</div>
              <div>Date: {new Date().toLocaleDateString('en-GB')}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <strong>Student:</strong> {s.name}
            </div>
            <div>
              <strong>Roll No:</strong> <span className="font-mono">{s.id}</span>
            </div>
            <div>
              <strong>Father Name:</strong> {s.fatherName}
            </div>
            <div>
              <strong>Batch:</strong> {s.batch}
            </div>
          </div>
          <table className="w-full text-sm border border-slate-300 border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="p-2 border border-slate-300 text-left">Description</th>
                <th className="p-2 border border-slate-300 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border border-slate-300">
                  Monthly Tuition Fee ({printJob.month} 2026)
                </td>
                <td className="p-2 border border-slate-300 text-right font-mono font-bold">
                  ₹{s.feeAmount}.00
                </td>
              </tr>
            </tbody>
          </table>
          <div className="flex justify-between pt-6 text-xs">
            <span>Status: PAID</span>
            <span className="font-bold">Authorized Signatory (GCC Panki Office)</span>
          </div>
        </div>
      </div>
    );
  }

  if (printJob.kind === 'admit-card') {
    const s = printJob.student;
    return (
      <div id="print-area">
        <div className="max-w-xl mx-auto border-2 border-slate-950 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-300 pb-3">
            <div className="flex items-center gap-3">
              <GccLogo size={46} />
              <div>
                <h1 className="text-lg font-extrabold">{state.settings.shortName.toUpperCase()} · TEST ADMIT CARD</h1>
                <p className="text-xs">Monthly Tuition Test · {state.settings.address}</p>
                <p className="text-[11px] font-mono">Ph: +91 {state.settings.phone}</p>
              </div>
            </div>
            <QrCodeBox value={s.id} size={74} />
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <strong>Candidate Name:</strong> {s.name}
            </div>
            <div>
              <strong>Roll No:</strong> <span className="font-mono font-bold">{s.id}</span>
            </div>
            <div>
              <strong>Father Name:</strong> {s.fatherName}
            </div>
            <div>
              <strong>Batch:</strong> {s.batch}
            </div>
            <div>
              <strong>Exam Center:</strong> GCC Main Hall, Satyari Chowk
            </div>
            <div>
              <strong>Reporting Time:</strong> Sunday, 9:30 AM
            </div>
          </div>
          <div className="text-xs text-slate-600 pt-2 border-t border-slate-300">
            Instructions: Bring blue/black ballpoint pen and printed Admit Card. Electronic
            calculators are not allowed.
          </div>
        </div>
      </div>
    );
  }

  if (printJob.kind === 'merit-list') {
    const rows = state.students
      .filter((s) => s.batch === printJob.batch)
      .map((s) => ({ student: s, res: getLatestResult(s) }))
      .filter((r) => r.res !== null)
      .sort((a, b) => (b.res?.percentage || 0) - (a.res?.percentage || 0));

    return (
      <div id="print-area">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="flex items-center gap-3 border-b-2 border-slate-950 pb-3">
            <GccLogo size={46} />
            <div>
              <h1 className="text-lg font-extrabold">
                {state.settings.schoolName.toUpperCase()} — BATCH MERIT LIST
              </h1>
              <p className="text-xs">
                {printJob.batch} · {printJob.examName} · {state.settings.address}
              </p>
            </div>
          </div>
          <table className="w-full text-xs border border-slate-400 border-collapse tabular-nums">
            <thead>
              <tr className="bg-slate-100">
                <th className="p-2 border border-slate-300">Rank</th>
                <th className="p-2 border border-slate-300">Roll No</th>
                <th className="p-2 border border-slate-300">Student Name</th>
                <th className="p-2 border border-slate-300 text-right">Marks</th>
                <th className="p-2 border border-slate-300 text-right">%</th>
                <th className="p-2 border border-slate-300 text-center">Grade</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.student.id}>
                  <td className="p-2 border border-slate-300 font-bold">#{i + 1}</td>
                  <td className="p-2 border border-slate-300 font-mono">{r.student.id}</td>
                  <td className="p-2 border border-slate-300 font-bold">{r.student.name}</td>
                  <td className="p-2 border border-slate-300 text-right">
                    {r.res?.totalObtained}/{r.res?.totalMax}
                  </td>
                  <td className="p-2 border border-slate-300 text-right font-bold">
                    {r.res?.percentage}%
                  </td>
                  <td className="p-2 border border-slate-300 text-center">{r.res?.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (printJob.kind === 'bulk-id-cards') {
    return (
      <div id="print-area">
        <div className="space-y-4">
          <div className="text-center border-b border-slate-300 pb-2">
            <h1 className="text-base font-extrabold">
              GOAL COACHING CENTRE — BATCH ID CARDS ({printJob.batchLabel})
            </h1>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {printJob.students.map((s) => (
              <div
                key={s.id}
                className="border-2 border-slate-950 rounded-xl p-4 space-y-2.5 break-inside-avoid"
              >
                <div className="flex items-center gap-2 pb-2 border-b border-slate-300">
                  <GccLogo size={32} />
                  <div>
                    <div className="text-xs font-extrabold">{state.settings.schoolName.toUpperCase()}</div>
                    <div className="text-[10px]">Academic Tuition · {state.settings.address}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs space-y-0.5">
                    <div className="font-extrabold text-sm">{s.name}</div>
                    <div>S/o {s.fatherName}</div>
                    <div>{s.batch}</div>
                    <div className="font-mono font-bold">Roll: {s.id}</div>
                    <div className="font-mono">Mob: {s.phone}</div>
                  </div>
                  <QrCodeBox value={s.id} size={64} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (printJob.kind === 'bulk-admit-cards') {
    return (
      <div id="print-area">
        <div className="space-y-5">
          {printJob.students.map((s) => (
            <div
              key={s.id}
              className="border-2 border-slate-950 rounded-xl p-5 space-y-3 break-inside-avoid"
            >
              <div className="flex items-center justify-between border-b border-slate-300 pb-2">
                <div className="flex items-center gap-2.5">
                  <GccLogo size={38} />
                  <div>
                    <div className="text-sm font-extrabold">
                      {state.settings.shortName.toUpperCase()} · TEST ADMIT CARD
                    </div>
                    <div className="text-xs">{printJob.examTitle} · {state.settings.address}</div>
                  </div>
                </div>
                <QrCodeBox value={s.id} size={60} />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <strong>Candidate:</strong> {s.name}
                </div>
                <div>
                  <strong>Roll No:</strong> <span className="font-mono font-bold">{s.id}</span>
                </div>
                <div>
                  <strong>Father:</strong> {s.fatherName}
                </div>
                <div>
                  <strong>Batch:</strong> {s.batch}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (printJob.kind === 'certificate') {
    const s = printJob.student;
    return (
      <div id="print-area">
        <div className="max-w-3xl mx-auto border-4 border-double border-slate-950 rounded-2xl p-10 space-y-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <GccLogo size={64} />
            <h1 className="text-2xl font-extrabold tracking-tight">
              {state.settings.schoolName.toUpperCase()}
            </h1>
            <p className="text-xs">
              Academic Tuition Centre · {state.settings.address} · Ph: +91 {state.settings.phone}
            </p>
          </div>

          <div className="py-2 border-y-2 border-slate-950">
            <h2 className="text-xl font-extrabold uppercase tracking-wider">
              {printJob.certType}
            </h2>
          </div>

          <div className="space-y-3 text-sm leading-relaxed max-w-xl mx-auto">
            <p>This is proudly presented to</p>
            <div className="text-2xl font-extrabold underline underline-offset-4">
              {s.name}
            </div>
            <p className="text-xs">
              S/o / D/o <strong>{s.fatherName}</strong> · Roll No:{' '}
              <span className="font-mono font-bold">{s.id}</span> · Batch:{' '}
              <strong>{s.batch}</strong>
            </p>
            <p className="pt-2 text-sm">{printJob.citation}</p>
          </div>

          <div className="flex items-end justify-between pt-8 text-xs">
            <div className="text-left">
              <div>Date of Issue: {printJob.issueDate}</div>
              <div className="font-mono text-[10px] mt-1">Verify ID: {s.id}</div>
            </div>
            <QrCodeBox value={`${s.id}-${printJob.certType}`} size={68} />
            <div className="text-right">
              <div className="font-bold border-t border-slate-950 pt-1">
                Md Jamshed Sir
              </div>
              <div>Director &amp; Founder, GCC Panki</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Official Marksheet or Progress Report Card
  const s = printJob.student;
  const examIdx = printJob.kind === 'marksheet' ? printJob.examIndex : 0;
  const res = s.examResults?.[examIdx] || getLatestResult(s);
  const rank =
    printJob.kind === 'marksheet'
      ? printJob.rank
      : res
        ? computeBatchRank(state.students, s.id, s.batch, res.examName)
        : 1;

  return (
    <div id="print-area">
      <div className="max-w-2xl mx-auto border-2 border-slate-950 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b-2 border-slate-950 pb-3">
          <div className="flex items-center gap-3">
            <GccLogo size={50} />
            <div>
              <h1 className="text-lg font-extrabold">{state.settings.schoolName.toUpperCase()}</h1>
              <p className="text-xs">
                {printJob.kind === 'report-card'
                  ? 'Tuition Progress Report Card'
                  : 'Tuition Test Statement of Marks'}{' '}
                · {state.settings.address} · Ph: +91 {state.settings.phone}
              </p>
            </div>
          </div>
          <QrCodeBox value={s.id} size={70} />
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <strong>Student:</strong> {s.name}
          </div>
          <div>
            <strong>Roll No:</strong> <span className="font-mono font-bold">{s.id}</span>
          </div>
          <div>
            <strong>Father Name:</strong> {s.fatherName}
          </div>
          <div>
            <strong>Batch:</strong> {s.batch}
          </div>
          <div>
            <strong>Attendance:</strong> {s.attendance}%
          </div>
          <div>
            <strong>Batch Rank:</strong> #{rank}
          </div>
        </div>

        {res ? (
          <>
            <div className="text-xs font-bold text-indigo-950">
              Examination: {res.examName} ({res.examDate}) · {res.examType}
            </div>
            <table className="w-full text-sm border border-slate-300 border-collapse tabular-nums">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-2 border border-slate-300 text-left">Subject</th>
                  <th className="p-2 border border-slate-300 text-right">Max Marks</th>
                  <th className="p-2 border border-slate-300 text-right">Obtained</th>
                </tr>
              </thead>
              <tbody>
                {res.subjects.map((sub, i) => (
                  <tr key={i}>
                    <td className="p-2 border border-slate-300">{sub.subject}</td>
                    <td className="p-2 border border-slate-300 text-right">{sub.maxMarks}</td>
                    <td className="p-2 border border-slate-300 text-right font-bold">
                      {sub.obtained}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-extrabold">
                  <td className="p-2 border border-slate-300">
                    Total ({res.percentage}% · Grade {res.grade})
                  </td>
                  <td className="p-2 border border-slate-300 text-right">{res.totalMax}</td>
                  <td className="p-2 border border-slate-300 text-right">{res.totalObtained}</td>
                </tr>
              </tfoot>
            </table>
          </>
        ) : (
          <p className="text-sm text-slate-600">No examination marks recorded yet.</p>
        )}

        <div className="flex justify-between pt-8 text-xs">
          <span>Examination Controller</span>
          <span className="font-bold">Director (Md Jamshed Sir)</span>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Check, Printer } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { MONTHS } from '../../data/seedData';
import { computeBatchRank, getLatestResult } from '../../utils/portalHelpers';

export function ParentPortal() {
  const { state, currentUser, activeDashTab, triggerPrint } = usePortal();

  const stu =
    state.students.find((s) => s.id === currentUser?.studentId) || state.students[0];
  const latestRes = getLatestResult(stu);
  const rank = latestRes
    ? computeBatchRank(state.students, stu.id, stu.batch, latestRes.examName)
    : 1;
  const paidMonths = MONTHS.filter((m) => Boolean(stu.feeMonths?.[m]));

  if (activeDashTab === 'fees') {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-lg text-slate-950">
              Monthly Fee Status — {stu.name}
            </h3>
            <p className="text-xs text-slate-500">
              Roll No: <span className="font-mono font-bold">{stu.id}</span> · Monthly Fee: ₹
              {stu.feeAmount}
            </p>
          </div>
          <div className="text-xs font-extrabold text-emerald-700 tabular-nums">
            {paidMonths.length} / 12 Months Paid
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 tabular-nums">
          {MONTHS.map((m) => {
            const paid = Boolean(stu.feeMonths?.[m]);
            return (
              <div
                key={m}
                className={`p-3 rounded-xl border text-center ${
                  paid
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                <div className="text-xs font-extrabold">{m} 2026</div>
                <div className="text-[11px] font-semibold mt-1 inline-flex items-center gap-1">
                  {paid && <Check className="w-3 h-3" />}
                  <span>{paid ? 'Paid' : 'Pending'}</span>
                </div>
                {paid && (
                  <button
                    type="button"
                    onClick={() => triggerPrint({ kind: 'fee-receipt', student: stu, month: m })}
                    className="mt-2 w-full py-1 rounded bg-white border border-emerald-300 text-[10px] font-bold hover:bg-emerald-600 hover:text-white transition-colors"
                  >
                    Receipt
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-bold text-indigo-900">
            {stu.id} · {stu.batch}
          </div>
          <h2 className="text-xl font-extrabold text-slate-950 mt-0.5">{stu.name}</h2>
          <p className="text-xs text-slate-500">
            Guardian: {stu.fatherName} · Attendance: <strong>{stu.attendance}%</strong> · Today:{' '}
            <strong>{stu.todayStatus}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => triggerPrint({ kind: 'report-card', student: stu })}
          className="px-4 py-2.5 rounded-xl bg-indigo-950 text-amber-400 text-xs font-extrabold inline-flex items-center gap-1.5"
        >
          <Printer className="w-4 h-4" />
          <span>Print Progress Report Card</span>
        </button>
      </div>

      {latestRes && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div>
              <h3 className="font-extrabold text-base text-slate-950">{latestRes.examName}</h3>
              <p className="text-xs text-slate-500">
                {latestRes.examDate} · {latestRes.examType}
              </p>
            </div>
            <div className="text-right tabular-nums">
              <div className="text-xl font-extrabold text-emerald-700">
                {latestRes.percentage}% (Grade {latestRes.grade})
              </div>
              <div className="text-xs font-bold text-amber-700">Batch Rank #{rank}</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs tabular-nums">
            {latestRes.subjects.map((sub, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between"
              >
                <span className="font-semibold">{sub.subject}</span>
                <strong className="text-slate-950">
                  {sub.obtained}/{sub.maxMarks}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
        <h3 className="font-extrabold text-sm text-slate-950">Recent Attendance Log</h3>
        <div className="flex flex-wrap gap-2 text-xs font-mono text-slate-600">
          {(stu.attendanceLog || []).slice(0, 10).map((entry, idx) => (
            <span key={idx}>
              {entry}
              {idx < Math.min(9, (stu.attendanceLog || []).length - 1) ? ' · ' : ''}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Printer, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { MONTHS } from '../../data/seedData';
import type { Student } from '../../types/portal';
import { getLatestResult } from '../../utils/portalHelpers';
import { QrCodeBox } from '../common/QrCodeBox';

export function StudentDossierModal({
  student,
  onClose,
}: {
  student: Student | null;
  onClose: () => void;
}) {
  const { triggerPrint } = usePortal();
  if (!student) return null;

  const paidCount = MONTHS.filter((m) => Boolean(student.feeMonths?.[m])).length;
  const lr = getLatestResult(student);

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative space-y-5 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close student dossier"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="text-xs font-mono font-bold text-indigo-900">
              {student.id} · {student.batch}
            </div>
            <h3 className="text-xl font-extrabold text-slate-950 mt-0.5">
              {student.name}
            </h3>
            <div className="text-xs text-slate-500">
              Father: {student.fatherName} · Mob: {student.phone}
            </div>
          </div>
          <QrCodeBox value={student.id} size={74} />
        </div>

        <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-lg font-extrabold text-emerald-700">
              {student.attendance}%
            </div>
            <div className="text-[11px] text-slate-500">Attendance</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-lg font-extrabold text-indigo-950">
              {lr ? `${lr.percentage}%` : 'N/A'}
            </div>
            <div className="text-[11px] text-slate-500">Latest Result</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-lg font-extrabold text-amber-700">
              {paidCount}/12
            </div>
            <div className="text-[11px] text-slate-500">Months Paid</div>
          </div>
        </div>

        <div>
          <div className="text-xs font-bold text-slate-700 mb-2">
            Recent Attendance Log
          </div>
          <div className="text-xs text-slate-600 flex flex-wrap gap-2">
            {(student.attendanceLog || []).slice(0, 8).map((entry, idx) => (
              <span key={idx} className="font-mono">
                {entry}
                {idx < Math.min(7, (student.attendanceLog || []).length - 1) ? ' · ' : ''}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={() => triggerPrint({ kind: 'report-card', student })}
            className="px-4 py-2 rounded-xl bg-indigo-950 text-amber-400 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report Card</span>
          </button>
          <button
            type="button"
            onClick={() => triggerPrint({ kind: 'id-card', student })}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print ID Card</span>
          </button>
        </div>
      </div>
    </div>
  );
}

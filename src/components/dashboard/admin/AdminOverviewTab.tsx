import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Download,
  FileSpreadsheet,
  RotateCcw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortal } from '../../../context/PortalContext';
import { MONTHS } from '../../../data/seedData';
import type { Student } from '../../../types/portal';
import {
  exportFeeLedgerExcel,
  exportResultsExcel,
  exportStudentsExcel,
} from '../../../utils/excelHelpers';
import {
  downloadTextFile,
  exportAllResultsCSV,
  exportStudentsCSV,
  formatWhatsAppReminderUrl,
  getLatestResult,
} from '../../../utils/portalHelpers';
import { StudentDossierModal } from '../../modals/StudentDossierModal';

const CHART_COLORS = ['#1e1b4b', '#d97706', '#059669', '#dc2626', '#2563eb', '#7c3aed'];

export function AdminOverviewTab({
  onNavigateTab,
}: {
  onNavigateTab: (tab: string) => void;
}) {
  const { state, resetDemoData, showToast } = usePortal();
  const [dossierStudent, setDossierStudent] = useState<Student | null>(null);

  const metrics = useMemo(() => {
    const totalStudents = state.students.length;
    const presentToday = state.students.filter((s) => s.todayStatus === 'Present').length;
    const avgAttendance =
      totalStudents > 0
        ? Math.round(
            state.students.reduce((acc, s) => acc + s.attendance, 0) / totalStudents,
          )
        : 0;

    let collectedAmount = 0;
    let pendingAmount = 0;

    state.students.forEach((s) => {
      const paidCount = MONTHS.filter((m) => Boolean(s.feeMonths?.[m])).length;
      const unpaidCount = 12 - paidCount;
      collectedAmount += paidCount * s.feeAmount;
      pendingAmount += unpaidCount * s.feeAmount;
    });

    const totalExpenses = (state.expenses || []).reduce((acc, e) => acc + e.amount, 0);
    const openEnquiries = state.enquiries.filter((e) => e.status === 'New').length;
    const openDoubts = state.doubts.filter((d) => !d.reply).length;

    const batchMap = new Map<
      string,
      { count: number; attSum: number; scoreSum: number; scoredCount: number; paidSlots: number }
    >();

    state.students.forEach((s) => {
      const entry = batchMap.get(s.batch) || {
        count: 0,
        attSum: 0,
        scoreSum: 0,
        scoredCount: 0,
        paidSlots: 0,
      };
      entry.count += 1;
      entry.attSum += s.attendance;
      entry.paidSlots += MONTHS.filter((m) => Boolean(s.feeMonths?.[m])).length;
      const lr = getLatestResult(s);
      if (lr) {
        entry.scoreSum += lr.percentage;
        entry.scoredCount += 1;
      }
      batchMap.set(s.batch, entry);
    });

    const batchBreakdown = Array.from(batchMap.entries()).map(([batch, data]) => ({
      batch,
      shortBatch: batch
        .replace('Class ', '')
        .replace(' JAC/CBSE', '')
        .replace(' Foundation', ' Fdn')
        .replace(' Science ', ' '),
      count: data.count,
      avgAtt: Math.round(data.attSum / data.count),
      avgScore: data.scoredCount > 0 ? Math.round(data.scoreSum / data.scoredCount) : 0,
      feePct: Math.round((data.paidSlots / (data.count * 12)) * 100),
    }));

    const batchFeesChart = Array.from(
      state.students.reduce((map, s) => {
        const paidCount = MONTHS.filter((m) => Boolean(s.feeMonths?.[m])).length;
        const curr = map.get(s.batch) || { collected: 0, pending: 0 };
        curr.collected += paidCount * s.feeAmount;
        curr.pending += (12 - paidCount) * s.feeAmount;
        map.set(s.batch, curr);
        return map;
      }, new Map<string, { collected: number; pending: number }>()),
    ).map(([batch, val]) => ({
      batch: batch
        .replace('Class ', '')
        .replace(' JAC/CBSE', '')
        .replace(' Foundation', ' Fdn')
        .replace(' Science ', ' '),
      Collected: val.collected,
      Pending: val.pending,
    }));

    const gradeCounts = new Map<string, number>();
    state.students.forEach((s) => {
      const lr = getLatestResult(s);
      const g = lr?.grade || 'Unranked';
      gradeCounts.set(g, (gradeCounts.get(g) || 0) + 1);
    });
    const gradeDistribution = Array.from(gradeCounts.entries()).map(([name, value]) => ({
      name,
      value,
    }));

    const attentionStudents = state.students
      .map((s) => ({
        student: s,
        pendingMonths: MONTHS.filter((m) => !s.feeMonths?.[m]),
      }))
      .filter((item) => item.student.attendance < 88 || item.pendingMonths.length >= 3);

    return {
      totalStudents,
      presentToday,
      avgAttendance,
      collectedAmount,
      pendingAmount,
      totalExpenses,
      netBalance: collectedAmount - totalExpenses,
      openEnquiries,
      openDoubts,
      batchBreakdown,
      batchFeesChart,
      gradeDistribution,
      attentionStudents,
    };
  }, [state.doubts, state.enquiries, state.expenses, state.students]);

  const exportFeeDefaultersCSV = () => {
    const header = ['Roll No', 'Student', 'Father', 'Batch', 'Phone', 'Pending Months', 'Due Amount (INR)'];
    const rows = state.students
      .map((s) => {
        const pending = MONTHS.filter((m) => !s.feeMonths?.[m]);
        if (pending.length === 0) return null;
        return [
          s.id,
          `"${s.name}"`,
          `"${s.fatherName}"`,
          `"${s.batch}"`,
          s.parentPhone || s.phone,
          `"${pending.join(' ')}"`,
          pending.length * s.feeAmount,
        ].join(',');
      })
      .filter(Boolean);

    downloadTextFile(
      `GCC_Panki_Fee_Dues_${new Date().toISOString().slice(0, 10)}.csv`,
      [header.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8',
    );
    showToast('Exported Pending Fee Dues CSV!');
  };

  return (
    <>
      <div className="space-y-6">
        {/* Top KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Enrolled Students</div>
            <div className="text-2xl font-extrabold text-indigo-950 mt-1">
              {metrics.totalStudents}
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold mt-1">
              {metrics.presentToday} Present Today · {metrics.avgAttendance}% Avg Att.
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Annual Fee Collected</div>
            <div className="text-2xl font-extrabold text-emerald-700 mt-1">
              ₹{metrics.collectedAmount.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-red-600 font-semibold mt-1">
              ₹{metrics.pendingAmount.toLocaleString('en-IN')} Pending Dues
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Net Coaching Balance</div>
            <div className="text-2xl font-extrabold text-slate-950 mt-1">
              ₹{metrics.netBalance.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-1">
              Expenses: ₹{metrics.totalExpenses.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Action Queue</div>
            <div className="text-2xl font-extrabold text-amber-700 mt-1">
              {metrics.openEnquiries + metrics.openDoubts}
            </div>
            <div className="text-[11px] text-slate-600 font-semibold mt-1">
              {metrics.openEnquiries} New Enquiries · {metrics.openDoubts} Open Doubts
            </div>
          </div>
        </div>

        {/* Batch Performance Breakdown + Action Queue */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-base text-slate-950">
                  Batch-Wise Academic &amp; Fee Health
                </h3>
                <p className="text-xs text-slate-500">
                  Live roll strength, attendance rate, latest exam average, and fee realization.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('courses')}
                className="text-xs font-bold text-indigo-950 hover:text-red-600 inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>Manage Batches</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse tabular-nums">
                <thead>
                  <tr className="bg-slate-100 text-slate-600">
                    <th className="p-2.5 border border-slate-200">Batch</th>
                    <th className="p-2.5 border border-slate-200 text-right">Students</th>
                    <th className="p-2.5 border border-slate-200 text-right">Attendance</th>
                    <th className="p-2.5 border border-slate-200 text-right">Avg Score</th>
                    <th className="p-2.5 border border-slate-200 text-right">Fees Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.batchBreakdown.map((row) => (
                    <tr key={row.batch} className="hover:bg-slate-50">
                      <td className="p-2.5 border border-slate-200 font-bold text-slate-950">
                        {row.batch}
                      </td>
                      <td className="p-2.5 border border-slate-200 text-right">{row.count}</td>
                      <td className="p-2.5 border border-slate-200 text-right font-semibold text-emerald-700">
                        {row.avgAtt}%
                      </td>
                      <td className="p-2.5 border border-slate-200 text-right font-semibold text-indigo-950">
                        {row.avgScore}%
                      </td>
                      <td className="p-2.5 border border-slate-200 text-right font-bold text-amber-700">
                        {row.feePct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-extrabold text-base text-slate-950 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Attention Required ({metrics.attentionStudents.length})</span>
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('fees')}
                className="text-xs font-bold text-indigo-950 hover:text-red-600"
              >
                Open Fee Ledger
              </button>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {metrics.attentionStudents.length > 0 ? (
                metrics.attentionStudents.map(({ student, pendingMonths }) => (
                  <div
                    key={student.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-950 truncate">
                        {student.name}{' '}
                        <span className="font-mono text-slate-400">({student.id})</span>
                      </div>
                      <div className="text-[11px] text-slate-600 tabular-nums">
                        Att: <strong>{student.attendance}%</strong> · Fee Due:{' '}
                        <strong className="text-red-600">{pendingMonths.length} mo</strong>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setDossierStudent(student)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-bold"
                      >
                        View
                      </button>
                      {pendingMonths.length > 0 && (
                        <a
                          href={formatWhatsAppReminderUrl(student, pendingMonths)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold"
                        >
                          WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">
                  All students are above 88% attendance and up to date on fees.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Analytics Charts */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h3 className="font-extrabold text-sm text-slate-950">
              Fee Collected vs Pending by Batch (₹)
            </h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.batchFeesChart} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="batch" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Collected" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Pending" fill="#dc2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h3 className="font-extrabold text-sm text-slate-950">
              Avg Attendance vs Exam Score (%)
            </h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.batchBreakdown} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="shortBatch" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="avgAtt" name="Attendance %" fill="#1e1b4b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="avgScore" name="Score %" fill="#d97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h3 className="font-extrabold text-sm text-slate-950">
              Latest Grade Distribution
            </h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.gradeDistribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {metrics.gradeDistribution.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Data Export & Backup Bar */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-base text-slate-950">
              Reports, Exports &amp; System Backup
            </h3>
            <p className="text-xs text-slate-500">
              Download Excel-ready CSV spreadsheets or restore seed data at any time.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                exportStudentsExcel(state.students);
                showToast('Exported Students Excel (.xlsx)!');
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Students Excel</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportResultsExcel(state.students);
                showToast('Exported Results Excel (.xlsx)!');
              }}
              className="px-4 py-2 rounded-xl bg-indigo-950 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Results Excel</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportFeeLedgerExcel(state.students);
                showToast('Exported Fee Ledger Excel (.xlsx)!');
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Fee Ledger Excel</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportStudentsCSV(state.students);
                showToast('Exported Students CSV!');
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
            >
              Students CSV
            </button>
            <button
              type="button"
              onClick={() => {
                exportAllResultsCSV(state.students, 'all');
                showToast('Exported Exam Results CSV!');
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
            >
              Results CSV
            </button>
            <button
              type="button"
              onClick={exportFeeDefaultersCSV}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
            >
              Fee Dues CSV
            </button>
            <button
              type="button"
              onClick={() => {
                downloadTextFile(
                  `GCC_Panki_Backup_${new Date().toISOString().slice(0, 10)}.json`,
                  JSON.stringify(state, null, 2),
                  'application/json',
                );
                showToast('Exported Full JSON Backup!');
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON Backup</span>
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>
          </div>
        </div>
      </div>

      <StudentDossierModal
        student={dossierStudent}
        onClose={() => setDossierStudent(null)}
      />
    </>
  );
}

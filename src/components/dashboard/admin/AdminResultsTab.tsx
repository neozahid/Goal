import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, Printer, SaveAll, Sparkles } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import { buildExamResult } from '../../../data/seedData';
import { exportAllResultsCSV, getLatestResult } from '../../../utils/portalHelpers';
import { ExamResultModal } from '../../modals/ExamResultModal';

export function AdminResultsTab() {
  const { state, saveItem, showToast, triggerPrint } = usePortal();

  const [batchFilter, setBatchFilter] = useState('Class 10th JAC/CBSE');
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [examStudentId, setExamStudentId] = useState('');
  const [examEditIndex, setExamEditIndex] = useState(-1);

  // Quick Batch Marks Entry
  const [quickExamName, setQuickExamName] = useState('Weekly Sunday Test (Dec 2026)');
  const [quickSubject, setQuickSubject] = useState('Mathematics');
  const [quickMax, setQuickMax] = useState(50);
  const [quickScores, setQuickScores] = useState<Record<string, string>>({});

  // AI Performance Analysis
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiInsight, setAiInsight] = useState('');

  const batches = useMemo(
    () => Array.from(new Set(state.students.map((s) => s.batch))),
    [state.students],
  );

  const batchStudents = useMemo(
    () =>
      batchFilter === 'all'
        ? state.students
        : state.students.filter((s) => s.batch === batchFilter),
    [batchFilter, state.students],
  );

  const handleBulkSave = (e: React.FormEvent) => {
    e.preventDefault();
    let updated = 0;
    const dateStr = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    batchStudents.forEach((stu) => {
      const rawVal = quickScores[stu.id];
      if (rawVal === undefined || rawVal.trim() === '') return;
      const obtained = Math.min(quickMax, Math.max(0, Number(rawVal) || 0));
      const nextRes = buildExamResult(quickExamName.trim(), dateStr, 'Weekly Test', [
        { subject: quickSubject.trim(), maxMarks: quickMax, obtained },
      ]);
      saveItem('students', {
        ...stu,
        examResults: [nextRes, ...(stu.examResults || [])],
      });
      updated += 1;
    });

    if (updated === 0) {
      showToast('Enter at least one student mark in the Quick Entry column.', 'error');
      return;
    }
    setQuickScores({});
    showToast(`Saved ${quickSubject} marks for ${updated} students!`);
  };

  const handleAiAnalyze = async () => {
    const lines = batchStudents.map((s) => {
      const lr = getLatestResult(s);
      const subText = lr
        ? lr.subjects.map((sub) => `${sub.subject}:${sub.obtained}/${sub.maxMarks}`).join(', ')
        : 'No exam';
      return `${s.name} (${s.id}) | Att:${s.attendance}% | ${lr ? `${lr.percentage}%` : 'N/A'} | ${subText}`;
    });
    if (lines.length === 0) {
      showToast('No students in this batch to analyze.', 'error');
      return;
    }
    setAiAnalyzing(true);
    setAiInsight('');
    try {
      const res = await fetch('/api/ai/analyze-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batch: batchFilter === 'all' ? 'All Batches' : batchFilter,
          summary: lines.join('\n'),
        }),
      });
      const data = (await res.json()) as { insight?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'AI analysis failed');
      setAiInsight(data.insight || '');
      showToast('AI Batch Performance Analysis ready!');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to analyze batch results right now.',
        'error',
      );
    } finally {
      setAiAnalyzing(false);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-base text-slate-950">
                Quick Batch Marks Publisher &amp; AI Analytics
              </h3>
              <p className="text-xs text-slate-500">
                Publish weekly scores for a batch, print merit lists, or run AI diagnostics.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={aiAnalyzing}
                onClick={handleAiAnalyze}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{aiAnalyzing ? 'Analyzing...' : 'AI Batch Insights'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setExamStudentId('');
                  setExamEditIndex(-1);
                  setExamModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-950 text-amber-400 text-xs font-extrabold"
              >
                + Multi-Subject Entry
              </button>
              <button
                type="button"
                onClick={() => {
                  exportAllResultsCSV(state.students, batchFilter);
                  showToast('Exported Results CSV!');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              {batchFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() =>
                    triggerPrint({
                      kind: 'merit-list',
                      batch: batchFilter,
                      examName: quickExamName,
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Merit List</span>
                </button>
              )}
            </div>
          </div>

          {aiInsight && (
            <div className="p-4 rounded-xl bg-indigo-950 text-white text-xs space-y-1.5 whitespace-pre-line">
              <div className="font-extrabold text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>AI Academic Director Report ({batchFilter})</span>
              </div>
              <div className="text-slate-100 leading-relaxed">{aiInsight}</div>
            </div>
          )}

          <form onSubmit={handleBulkSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
              >
                <option value="all">All Batches</option>
                {batches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <input
                required
                value={quickExamName}
                onChange={(e) => setQuickExamName(e.target.value)}
                placeholder="Exam Title"
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <input
                required
                value={quickSubject}
                onChange={(e) => setQuickSubject(e.target.value)}
                placeholder="Subject Name"
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  required
                  min={5}
                  value={quickMax}
                  onChange={(e) => setQuickMax(Number(e.target.value))}
                  placeholder="Max Marks"
                  className="w-24 px-3 py-2 rounded-xl border border-slate-300 font-mono"
                />
                <button
                  type="submit"
                  className="flex-1 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <SaveAll className="w-3.5 h-3.5" />
                  <span>Save Batch</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse tabular-nums">
                <thead>
                  <tr className="bg-slate-100 text-slate-600">
                    <th className="p-2.5 border border-slate-200">Roll No</th>
                    <th className="p-2.5 border border-slate-200">Student</th>
                    <th className="p-2.5 border border-slate-200">Latest Exam</th>
                    <th className="p-2.5 border border-slate-200">Latest %</th>
                    <th className="p-2.5 border border-slate-200">Quick Entry (/{quickMax})</th>
                    <th className="p-2.5 border border-slate-200 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {batchStudents.map((s) => {
                    const lr = getLatestResult(s);
                    return (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="p-2.5 border border-slate-200 font-mono font-bold">
                          {s.id}
                        </td>
                        <td className="p-2.5 border border-slate-200 font-bold">{s.name}</td>
                        <td className="p-2.5 border border-slate-200">
                          {lr ? lr.examName : 'No Exam Recorded'}
                        </td>
                        <td className="p-2.5 border border-slate-200 font-extrabold text-emerald-700">
                          {lr ? `${lr.percentage}% (${lr.grade})` : '—'}
                        </td>
                        <td className="p-2 border border-slate-200">
                          <input
                            type="number"
                            min={0}
                            max={quickMax}
                            placeholder={`0–${quickMax}`}
                            value={quickScores[s.id] ?? ''}
                            onChange={(e) =>
                              setQuickScores((prev) => ({ ...prev, [s.id]: e.target.value }))
                            }
                            className="w-24 px-2.5 py-1 rounded-lg border border-slate-300 font-mono"
                          />
                        </td>
                        <td className="p-2.5 border border-slate-200 text-center space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setExamStudentId(s.id);
                              setExamEditIndex(-1);
                              setExamModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded bg-indigo-950 text-amber-400 font-bold"
                          >
                            Add
                          </button>
                          {lr && (
                            <button
                              type="button"
                              onClick={() => {
                                setExamStudentId(s.id);
                                setExamEditIndex(0);
                                setExamModalOpen(true);
                              }}
                              className="px-2.5 py-1 rounded bg-slate-200 text-slate-900 font-bold"
                            >
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </form>
        </div>
      </div>

      <ExamResultModal
        open={examModalOpen}
        defaultStudentId={examStudentId}
        editIndex={examEditIndex}
        onClose={() => setExamModalOpen(false)}
      />
    </>
  );
}

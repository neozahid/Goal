import React, { useMemo, useState } from 'react';
import { Printer, Search, Trophy } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { TRANSLATIONS } from '../../data/translations';
import { computeBatchRank, getLatestResult } from '../../utils/portalHelpers';

export function ResultCheckerSection() {
  const { state, language, triggerPrint, showToast } = usePortal();
  const t = TRANSLATIONS[language];

  const [rollInput, setRollInput] = useState('GCC-2026-101');
  const [selectedBatch, setSelectedBatch] = useState('Class 10th JAC/CBSE');
  const [searchedId, setSearchedId] = useState('GCC-2026-101');

  const batches = useMemo(() => {
    const set = new Set(state.students.map((s) => s.batch));
    return Array.from(set);
  }, [state.students]);

  const foundStudent = useMemo(
    () =>
      state.students.find(
        (s) => s.id.toLowerCase() === searchedId.trim().toLowerCase(),
      ) || null,
    [searchedId, state.students],
  );

  const meritList = useMemo(() => {
    return state.students
      .filter((s) => s.batch === selectedBatch)
      .map((s) => {
        const lr = getLatestResult(s);
        return {
          student: s,
          result: lr,
          percentage: lr ? lr.percentage : 0,
        };
      })
      .filter((row) => row.result !== null)
      .sort((a, b) => b.percentage - a.percentage);
  }, [selectedBatch, state.students]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = rollInput.trim();
    if (!clean) return;
    setSearchedId(clean);
    const exists = state.students.some(
      (s) => s.id.toLowerCase() === clean.toLowerCase(),
    );
    if (!exists) {
      showToast(`Roll No "${clean}" not found. Try GCC-2026-101 to 112.`, 'error');
    }
  };

  const latestRes = foundStudent ? getLatestResult(foundStudent) : null;
  const rank =
    foundStudent && latestRes
      ? computeBatchRank(
          state.students,
          foundStudent.id,
          foundStudent.batch,
          latestRes.examName,
        )
      : 1;

  return (
    <section id="results" className="py-14 sm:py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2
            className={`text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 ${
              language === 'hi' ? 'font-hindi' : ''
            }`}
          >
            {t.resultsHeading}
          </h2>
          <p
            className={`text-sm text-slate-600 ${
              language === 'hi' ? 'font-hindi' : ''
            }`}
          >
            {t.resultsSub}
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: Roll Number Result Lookup */}
          <div className="lg:col-span-6 bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-5">
            <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={rollInput}
                onChange={(e) => setRollInput(e.target.value)}
                placeholder="Enter Roll No (e.g. GCC-2026-101)"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-950"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-950 hover:bg-red-600 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>Check Result</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Quick Sample:</span>
              {['GCC-2026-101', 'GCC-2026-103', 'GCC-2026-104', 'GCC-2026-110'].map(
                (sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setRollInput(sample);
                      setSearchedId(sample);
                    }}
                    className="font-mono font-bold text-indigo-950 hover:text-red-600 underline underline-offset-2"
                  >
                    {sample}
                  </button>
                ),
              )}
            </div>

            {foundStudent && latestRes ? (
              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="text-xs font-mono font-bold text-indigo-900">
                      {foundStudent.id} · {foundStudent.batch}
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-950 mt-0.5">
                      {foundStudent.name}
                    </h3>
                    <div className="text-xs text-slate-500">
                      S/o {foundStudent.fatherName} · {latestRes.examName}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-2xl font-extrabold text-emerald-700">
                      {latestRes.percentage}%
                    </div>
                    <div className="text-xs font-bold text-slate-700">
                      Grade {latestRes.grade} · Batch Rank #{rank}
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse tabular-nums">
                    <thead>
                      <tr className="text-slate-500 border-b border-slate-200">
                        <th className="py-2 pr-2">Subject</th>
                        <th className="py-2 px-2 text-right">Max</th>
                        <th className="py-2 pl-2 text-right">Obtained</th>
                      </tr>
                    </thead>
                    <tbody>
                      {latestRes.subjects.map((sub, idx) => (
                        <tr key={idx} className="border-b border-slate-100 last:border-0">
                          <td className="py-2 pr-2 font-semibold text-slate-800">
                            {sub.subject}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-500">
                            {sub.maxMarks}
                          </td>
                          <td className="py-2 pl-2 text-right font-bold text-slate-950">
                            {sub.obtained}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-slate-200 font-extrabold text-slate-950">
                        <td className="pt-2.5">Total</td>
                        <td className="pt-2.5 px-2 text-right">{latestRes.totalMax}</td>
                        <td className="pt-2.5 pl-2 text-right">
                          {latestRes.totalObtained}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      triggerPrint({
                        kind: 'marksheet',
                        student: foundStudent,
                        examIndex: 0,
                        rank,
                      })
                    }
                    className="px-4 py-2 rounded-lg bg-slate-950 hover:bg-amber-500 hover:text-slate-950 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Official Marksheet</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
                No student result found for Roll No <strong className="font-mono">{searchedId}</strong>.
              </div>
            )}
          </div>

          {/* Right: Batch Merit List */}
          <div className="lg:col-span-6 bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-600" />
                <h3 className="font-extrabold text-base text-slate-950">
                  Batch Merit List
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                >
                  {batches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    triggerPrint({
                      kind: 'merit-list',
                      batch: selectedBatch,
                      examName: meritList[0]?.result?.examName || 'Monthly Mega Test',
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print List</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse tabular-nums">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                    <th className="p-3">Rank</th>
                    <th className="p-3">Roll No</th>
                    <th className="p-3">Student</th>
                    <th className="p-3 text-right">Score</th>
                    <th className="p-3 text-right">%</th>
                  </tr>
                </thead>
                <tbody>
                  {meritList.length > 0 ? (
                    meritList.map((row, idx) => (
                      <tr
                        key={row.student.id}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                      >
                        <td className="p-3 font-extrabold text-indigo-950">
                          #{idx + 1}
                        </td>
                        <td className="p-3 font-mono text-slate-600">
                          <button
                            type="button"
                            onClick={() => {
                              setRollInput(row.student.id);
                              setSearchedId(row.student.id);
                            }}
                            className="hover:underline text-left"
                          >
                            {row.student.id}
                          </button>
                        </td>
                        <td className="p-3 font-bold text-slate-950">
                          {row.student.name}
                        </td>
                        <td className="p-3 text-right text-slate-600">
                          {row.result?.totalObtained}/{row.result?.totalMax}
                        </td>
                        <td className="p-3 text-right font-extrabold text-emerald-700">
                          {row.percentage}%
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-500">
                        No exam records published for this batch yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

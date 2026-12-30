import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, Clock, Download, IdCard, Printer, Sparkles, Youtube } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { MONTHS, buildExamResult } from '../../data/seedData';
import type { CbtTest, DoubtItem } from '../../types/portal';
import { computeBatchRank, downloadTextFile, getLatestResult } from '../../utils/portalHelpers';
import { GccLogo } from '../common/GccLogo';
import { QrCodeBox } from '../common/QrCodeBox';

interface CbtRuntime {
  active: boolean;
  submitted: boolean;
  test: CbtTest | null;
  qIdx: number;
  answers: Record<number, number>;
  marked: Record<number, boolean>;
  timeLeft: number;
  result: {
    score: number;
    max: number;
    accuracy: number;
    negDeducted: number;
    rank: number;
  } | null;
}

const INITIAL_CBT: CbtRuntime = {
  active: false,
  submitted: false,
  test: null,
  qIdx: 0,
  answers: {},
  marked: {},
  timeLeft: 0,
  result: null,
};

export function StudentPortal() {
  const { state, currentUser, activeDashTab, saveItem, showToast, triggerPrint } =
    usePortal();

  const stu =
    state.students.find((s) => s.id === currentUser?.studentId) || state.students[0];

  const [pyqQuery, setPyqQuery] = useState('');
  const [activeVideoId, setActiveVideoId] = useState(state.videos[0]?.id || 'v1');
  const [receiptMonth, setReceiptMonth] = useState('');
  const [doubtTeacher, setDoubtTeacher] = useState('Md Jamshed Sir');
  const [doubtSubject, setDoubtSubject] = useState('');
  const [doubtQuestion, setDoubtQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnswer, setAiAnswer] = useState('');
  const [cbt, setCbt] = useState<CbtRuntime>(INITIAL_CBT);
  const submittedRef = useRef(false);

  const feeMap = stu.feeMonths || {};
  const paidMonths = useMemo(
    () => MONTHS.filter((m) => Boolean(stu.feeMonths?.[m])),
    [stu.feeMonths],
  );
  const pendingMonths = MONTHS.filter((m) => !feeMap[m]);
  const latestRes = getLatestResult(stu);

  useEffect(() => {
    if (paidMonths.length === 0) {
      setReceiptMonth('');
    } else if (!paidMonths.includes(receiptMonth as (typeof MONTHS)[number])) {
      setReceiptMonth(paidMonths[0]);
    }
  }, [stu.id, paidMonths, receiptMonth]);

  const finishCbt = useCallback(
    (snapshot: CbtRuntime) => {
      if (!snapshot.test || submittedRef.current) return;
      submittedRef.current = true;

      let correct = 0;
      let wrong = 0;
      snapshot.test.questions.forEach((q, i) => {
        if (snapshot.answers[i] !== undefined) {
          if (snapshot.answers[i] === q.ans) correct += 1;
          else wrong += 1;
        }
      });

      const score = correct * snapshot.test.posMark - wrong * snapshot.test.negMark;
      const max = snapshot.test.questions.length * snapshot.test.posMark;
      const attempted = correct + wrong;
      const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
      const rank = accuracy >= 80 ? 1 : accuracy >= 50 ? 3 : 7;

      const updatedResults = [...(stu.examResults || [])];
      updatedResults.unshift(
        buildExamResult(
          snapshot.test.title,
          new Date().toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
          'Online CBT',
          [{ subject: 'CBT Online Score', maxMarks: max, obtained: Math.max(0, score) }],
        ),
      );
      saveItem('students', { ...stu, examResults: updatedResults });

      setCbt({
        ...snapshot,
        active: false,
        submitted: true,
        result: { score, max, accuracy, negDeducted: wrong * snapshot.test.negMark, rank },
      });
      showToast(`CBT Submitted & Saved to Exam Results! Score: ${score}/${max}`);
    },
    [saveItem, showToast, stu],
  );

  useEffect(() => {
    if (!cbt.active) return;
    const timer = window.setInterval(() => {
      setCbt((prev) => {
        if (!prev.active) return prev;
        if (prev.timeLeft <= 1) {
          window.clearInterval(timer);
          window.setTimeout(() => finishCbt(prev), 0);
          return { ...prev, timeLeft: 0 };
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cbt.active, finishCbt]);

  if (activeDashTab === 'overview') {
    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-3 gap-4 tabular-nums">
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="text-xs text-slate-500 font-semibold">Attendance</div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">
              {stu.attendance}%
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="text-xs text-slate-500 font-semibold">Latest Exam Result</div>
            <div className="text-2xl font-extrabold text-slate-950 mt-1">
              {latestRes ? `${latestRes.percentage}% (${latestRes.grade})` : 'N/A'}
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="text-xs text-slate-500 font-semibold">Pending Fee Months</div>
            <div className="text-2xl font-extrabold text-red-600 mt-1">
              {pendingMonths.length} Months
            </div>
          </div>
        </div>

        {/* Digital QR Student ID Card */}
        <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-lg border border-amber-500/40">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <GccLogo size={64} />
              <div>
                <div className="text-[11px] font-bold text-amber-400">
                  Goal Coaching Centre · Panki
                </div>
                <h2 className="text-xl font-extrabold">{stu.name}</h2>
                <p className="text-xs text-slate-300">{stu.batch}</p>
                <p className="text-xs font-bold text-amber-400 mt-1 font-mono">
                  Roll No: {stu.id} · Mob: {stu.phone}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-center gap-2.5">
              <QrCodeBox value={stu.id} size={92} />
              <button
                type="button"
                onClick={() => triggerPrint({ kind: 'id-card', student: stu })}
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print ID Card</span>
              </button>
            </div>
          </div>
        </div>

        {/* Weekly Class Timetable */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
          <h3 className="font-extrabold text-base text-slate-950">
            My Class Timetable ({stu.batch})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse tabular-nums">
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="p-2.5 border border-slate-200">Days</th>
                  <th className="p-2.5 border border-slate-200">Time</th>
                  <th className="p-2.5 border border-slate-200">Subject</th>
                  <th className="p-2.5 border border-slate-200">Faculty</th>
                  <th className="p-2.5 border border-slate-200">Hall</th>
                </tr>
              </thead>
              <tbody>
                {(state.timetable || [])
                  .filter((slot) => slot.batch === stu.batch)
                  .map((slot) => (
                    <tr key={slot.id} className="hover:bg-slate-50">
                      <td className="p-2.5 border border-slate-200 font-semibold">{slot.day}</td>
                      <td className="p-2.5 border border-slate-200 font-mono">{slot.time}</td>
                      <td className="p-2.5 border border-slate-200 font-bold text-slate-950">
                        {slot.subject}
                      </td>
                      <td className="p-2.5 border border-slate-200">{slot.faculty}</td>
                      <td className="p-2.5 border border-slate-200">{slot.room}</td>
                    </tr>
                  ))}
                {(state.timetable || []).filter((slot) => slot.batch === stu.batch).length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-slate-500">
                      Timetable will be updated by GCC Admin Office soon.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Batch Syllabus Completion Progress */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
          <h3 className="font-extrabold text-base text-slate-950">
            Batch Syllabus Progress ({stu.batch})
          </h3>
          {(state.syllabus || []).filter((item) => item.batch === stu.batch).length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-3 tabular-nums">
              {(state.syllabus || [])
                .filter((item) => item.batch === stu.batch)
                .map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-950">{item.chapter}</div>
                        <div className="text-[11px] text-slate-500">
                          {item.subject} · {item.faculty}
                        </div>
                      </div>
                      <span
                        className={`font-extrabold ${
                          item.status === 'Completed'
                            ? 'text-emerald-700'
                            : item.status === 'In Progress'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                        }`}
                      >
                        {item.progressPct}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          item.status === 'Completed'
                            ? 'bg-emerald-600'
                            : item.status === 'In Progress'
                              ? 'bg-amber-500'
                              : 'bg-slate-400'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, item.progressPct))}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-500">{item.status}</div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Syllabus chapters for {stu.batch} will appear here once published by GCC Admin.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (activeDashTab === 'results') {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <div>
          <h3 className="font-extrabold text-lg text-slate-950">
            My Exam Results &amp; Official Marksheets
          </h3>
          <p className="text-xs text-slate-500">
            All offline and online CBT exam results synced from GCC Examination Cell.
          </p>
        </div>
        <div className="space-y-4">
          {(stu.examResults || []).length > 0 ? (
            stu.examResults.map((r, idx) => {
              const rank = computeBatchRank(state.students, stu.id, stu.batch, r.examName);
              return (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div className="text-xs">
                      <span className="font-bold text-indigo-900">{r.examType}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-extrabold text-sm text-slate-950">{r.examName}</span>
                      <span className="text-slate-500 ml-1">({r.examDate})</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                      <span className="font-bold text-amber-700">Rank #{rank}</span>
                      <span className="font-extrabold text-emerald-700">
                        {r.percentage}% ({r.grade})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          triggerPrint({
                            kind: 'marksheet',
                            student: stu,
                            examIndex: idx,
                            rank,
                          })
                        }
                        className="px-3 py-1.5 rounded-lg bg-slate-950 text-amber-400 font-bold inline-flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Marksheet</span>
                      </button>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-950 to-amber-500"
                      style={{ width: `${Math.min(100, r.percentage)}%` }}
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-2 text-xs tabular-nums">
                    {r.subjects.map((sub, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-2.5 rounded-xl bg-white border border-slate-200 flex justify-between"
                      >
                        <span>{sub.subject}</span>
                        <strong className="text-slate-950">
                          {sub.obtained}/{sub.maxMarks}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-xs text-slate-500">
              No exam results yet. Attempt an Online CBT test or wait for offline results.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (activeDashTab === 'cbt') {
    if (!cbt.active && !cbt.submitted) {
      return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
          <div>
            <h3 className="font-extrabold text-lg text-slate-950">Online MCQ Test / CBT Mode</h3>
            <p className="text-xs text-slate-500">
              Practice JAC &amp; CBSE Board chapter-wise objective timed tests (+1 / 0 marking) for
              Classes 6th–12th.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {state.tests.map((t) => (
              <div
                key={t.id}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-amber-500 space-y-3"
              >
                <div className="text-xs font-extrabold text-red-600">
                  +{t.posMark} / -{t.negMark} Marking
                </div>
                <h4 className="font-extrabold text-base text-slate-950">{t.title}</h4>
                <div className="text-xs text-slate-500 tabular-nums">
                  {t.questions.length} Questions · {t.durationMins} Minutes
                </div>
                <button
                  type="button"
                  disabled={t.questions.length === 0}
                  onClick={() => {
                    submittedRef.current = false;
                    setCbt({
                      active: true,
                      submitted: false,
                      test: t,
                      qIdx: 0,
                      answers: {},
                      marked: {},
                      timeLeft: t.durationMins * 60,
                      result: null,
                    });
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-red-600 disabled:opacity-50 text-white font-bold text-xs transition-colors"
                >
                  {t.questions.length > 0 ? 'Start CBT Test' : 'No Questions Added Yet'}
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (cbt.active && cbt.test) {
      const q = cbt.test.questions[cbt.qIdx];
      const mins = Math.floor(cbt.timeLeft / 60);
      const secs = cbt.timeLeft % 60;
      return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
          <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-slate-200">
            <div>
              <div className="text-xs font-extrabold text-red-600">{cbt.test.title}</div>
              <div className="text-xs text-slate-500 tabular-nums">
                Question {cbt.qIdx + 1} of {cbt.test.questions.length}
              </div>
            </div>
            <div className="px-4 py-1.5 rounded-xl bg-slate-950 text-amber-400 font-mono font-extrabold text-sm tabular-nums inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-4">
              <p className="font-bold text-base text-slate-950">
                Q{cbt.qIdx + 1}. {q.q}
              </p>
              <div className="space-y-2.5">
                {q.opts.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setCbt((p) => ({ ...p, answers: { ...p.answers, [p.qIdx]: idx } }))
                    }
                    className={`w-full text-left p-3.5 rounded-xl border text-sm font-semibold transition-colors ${
                      cbt.answers[cbt.qIdx] === idx
                        ? 'bg-slate-950 text-amber-400 border-slate-950'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}. {opt}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    setCbt((p) => ({ ...p, qIdx: Math.max(0, p.qIdx - 1) }))
                  }
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCbt((p) => ({
                      ...p,
                      marked: { ...p.marked, [p.qIdx]: !p.marked[p.qIdx] },
                    }))
                  }
                  className="px-4 py-2 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold"
                >
                  Mark for Review
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCbt((p) => {
                      const nextAns = { ...p.answers };
                      delete nextAns[p.qIdx];
                      return { ...p, answers: nextAns };
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCbt((p) => ({
                      ...p,
                      qIdx: Math.min((p.test?.questions.length || 1) - 1, p.qIdx + 1),
                    }))
                  }
                  className="px-4 py-2 rounded-xl bg-indigo-950 text-white text-xs font-bold"
                >
                  Next
                </button>
                <button
                  type="button"
                  onClick={() => finishCbt(cbt)}
                  className="ml-auto px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
                >
                  Submit Test
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="text-xs font-extrabold text-slate-950 mb-3">Question Palette</div>
              <div className="grid grid-cols-4 gap-2 tabular-nums">
                {cbt.test.questions.map((_, i) => {
                  let cls = 'bg-white border border-slate-300 text-slate-700';
                  if (cbt.marked[i]) cls = 'bg-amber-400 text-slate-950';
                  else if (cbt.answers[i] !== undefined) cls = 'bg-emerald-600 text-white';
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCbt((p) => ({ ...p, qIdx: i }))}
                      className={`py-2 rounded-lg text-xs font-bold ${cls} ${
                        i === cbt.qIdx ? 'ring-2 ring-slate-950' : ''
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (cbt.submitted && cbt.result && cbt.test) {
      const r = cbt.result;
      return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-lg text-slate-950">
              CBT Test Result &amp; Answer Key
            </h3>
            <button
              type="button"
              onClick={() => {
                submittedRef.current = false;
                setCbt(INITIAL_CBT);
              }}
              className="px-4 py-2 rounded-xl bg-slate-950 text-amber-400 text-xs font-bold"
            >
              Back to Tests
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center tabular-nums">
            <div className="p-4 rounded-xl bg-slate-950 text-white">
              <div className="text-xl font-extrabold text-amber-400">
                {r.score}/{r.max}
              </div>
              <div className="text-[11px]">Final Score</div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-xl font-extrabold text-emerald-700">{r.accuracy}%</div>
              <div className="text-[11px]">Accuracy</div>
            </div>
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
              <div className="text-xl font-extrabold text-red-600">-{r.negDeducted}</div>
              <div className="text-[11px]">Negative Marks</div>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
              <div className="text-xl font-extrabold text-amber-700">#{r.rank}</div>
              <div className="text-[11px]">Batch Rank</div>
            </div>
          </div>
          <div className="space-y-3">
            {cbt.test.questions.map((q, i) => {
              const ua = cbt.answers[i];
              const ok = ua === q.ans;
              return (
                <div
                  key={i}
                  className={`p-4 rounded-xl border text-xs space-y-1 ${
                    ok ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/50 border-rose-200'
                  }`}
                >
                  <div className="font-bold text-slate-950">
                    Q{i + 1}. {q.q}
                  </div>
                  <div>
                    Your Answer:{' '}
                    <strong>{ua !== undefined ? q.opts[ua] : 'Unattempted'}</strong> | Correct:{' '}
                    <strong className="text-emerald-700">{q.opts[q.ans]}</strong>
                  </div>
                  <div className="text-slate-600">
                    <strong>Explanation:</strong> {q.exp}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
  }

  if (activeDashTab === 'pyq') {
    const clean = pyqQuery.toLowerCase();
    const list = state.pyqs.filter(
      (p) =>
        p.title.toLowerCase().includes(clean) ||
        p.type.toLowerCase().includes(clean) ||
        p.classLevel.toLowerCase().includes(clean),
    );
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-lg text-slate-950">
              JAC Board &amp; NCERT PYQ Bank
            </h3>
            <p className="text-xs text-slate-500">
              Previous Year Papers, JAC Model Sets, Formula Sheets &amp; Chapter Notes.
            </p>
          </div>
          <input
            value={pyqQuery}
            onChange={(e) => setPyqQuery(e.target.value)}
            placeholder="Search PYQ / Subject..."
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs w-full sm:w-56"
          />
        </div>
        <div className="space-y-3">
          {list.length > 0 ? (
            list.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-[11px] font-bold text-indigo-900">
                    {p.classLevel} · {p.type}
                  </div>
                  <div className="font-bold text-sm text-slate-950 font-hindi mt-0.5">
                    {p.title}
                  </div>
                  <div className="text-[11px] text-slate-500">By {p.by}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile(
                      `${p.title.replace(/[^a-z0-9]/gi, '_')}.txt`,
                      `${p.title}\nClass: ${p.classLevel} | Type: ${p.type} | Faculty: ${p.by}\nGoal Coaching Centre, Satyari Chowk, Panki, Palamu\n\n${p.content}`,
                      'text/plain;charset=utf-8',
                    );
                    showToast(`Downloaded: ${p.title}`);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-amber-500 hover:text-slate-950 text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500">No matching PYQ found.</p>
          )}
        </div>
      </div>
    );
  }

  if (activeDashTab === 'videos') {
    const activeVid = state.videos.find((v) => v.id === activeVideoId) || state.videos[0];
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <h3 className="font-extrabold text-lg text-slate-950 flex items-center gap-2">
          <Youtube className="w-5 h-5 text-red-600" />
          <span>GCC Panki YouTube Video Classroom</span>
        </h3>
        {activeVid && (
          <div className="rounded-2xl overflow-hidden bg-slate-950 shadow-lg">
            <iframe
              className="w-full aspect-video"
              src={`https://www.youtube.com/embed/${activeVid.ytId}`}
              title={activeVid.title}
              allowFullScreen
            />
            <div className="p-4 text-white">
              <div className="text-xs text-amber-400 font-bold">
                {activeVid.subject} · {activeVid.classLevel} · {activeVid.faculty}
              </div>
              <div className="font-extrabold text-sm sm:text-base font-hindi mt-0.5">
                {activeVid.title}
              </div>
            </div>
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-4">
          {state.videos.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setActiveVideoId(v.id)}
              className={`flex gap-3 p-3 rounded-xl border text-left transition-colors ${
                v.id === activeVid?.id
                  ? 'bg-amber-50 border-amber-500'
                  : 'bg-slate-50 border-slate-200 hover:border-amber-400'
              }`}
            >
              <img
                src={v.thumb}
                alt={v.title}
                referrerPolicy="no-referrer"
                className="w-28 aspect-video object-cover rounded-lg shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-red-600">{v.faculty}</div>
                <div className="text-xs font-bold text-slate-950 font-hindi line-clamp-2">
                  {v.title}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  {v.classLevel} · {v.subject}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (activeDashTab === 'docs') {
    return (
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h3 className="font-extrabold text-lg text-slate-950 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span>Printable Monthly Fee Receipt</span>
          </h3>
          <p className="text-xs text-slate-500">
            Select any paid month to print or save official GCC Panki PDF receipt.
          </p>
          <select
            value={receiptMonth}
            onChange={(e) => setReceiptMonth(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {paidMonths.length > 0 ? (
              paidMonths.map((m) => (
                <option key={m} value={m}>
                  {m} 2026 — Paid (₹{stu.feeAmount})
                </option>
              ))
            ) : (
              <option value="">No Paid Months Yet</option>
            )}
          </select>
          <button
            type="button"
            onClick={() => {
              if (!receiptMonth) {
                showToast('No paid month selected!', 'error');
                return;
              }
              triggerPrint({ kind: 'fee-receipt', student: stu, month: receiptMonth });
            }}
            className="w-full py-3 rounded-xl bg-slate-950 hover:bg-red-600 text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save Fee Receipt (PDF)</span>
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h3 className="font-extrabold text-lg text-slate-950 flex items-center gap-2">
            <IdCard className="w-5 h-5 text-red-600" />
            <span>Exam Admit Card Generator</span>
          </h3>
          <p className="text-xs text-slate-500">
            Generate your official GCC Panki Weekly/Monthly CBT &amp; OMR Exam Admit Card.
          </p>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <div>
              <strong>Exam:</strong> GCC Monthly Mega Test (Dec 2026)
            </div>
            <div>
              <strong>Center:</strong> Satyari Chowk, Panki, Palamu
            </div>
            <div>
              <strong>Reporting:</strong> Sunday, 9:30 AM
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerPrint({ kind: 'admit-card', student: stu })}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Download Admit Card (PDF)</span>
          </button>
        </div>
      </div>
    );
  }

  const handleAskDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    const d: DoubtItem = {
      id: `d${Date.now()}`,
      studentName: stu.name,
      teacher: doubtTeacher,
      subject: doubtSubject.trim(),
      question: doubtQuestion.trim(),
      reply: aiAnswer || '',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    saveItem('doubts', d);
    setDoubtSubject('');
    setDoubtQuestion('');
    setAiAnswer('');
    showToast('Doubt submitted!');
  };

  const handleAskAiInstant = async () => {
    if (!doubtQuestion.trim()) {
      showToast('Pehle apna question likhen!', 'error');
      return;
    }
    setAiLoading(true);
    setAiAnswer('');
    try {
      const res = await fetch('/api/ai/doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: doubtSubject,
          question: doubtQuestion,
          studentName: stu.name,
        }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'AI server unavailable');
      setAiAnswer(data.answer || '');
      showToast('Instant AI Answer ready!');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to reach AI tutor right now.',
        'error',
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
      <h3 className="font-extrabold text-lg text-slate-950">Ask a Doubt</h3>
      <form onSubmit={handleAskDoubt} className="space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <select
            value={doubtTeacher}
            onChange={(e) => setDoubtTeacher(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="Md Jamshed Sir">Md Jamshed Sir (Director / Physics)</option>
            <option value="Nitish Sir">Nitish Sir (Mathematics)</option>
            <option value="Md Danish Sir">Md Danish Sir (English)</option>
            <option value="Awaish Sir">Awaish Sir (NCERT Social Science)</option>
          </select>
          <input
            required
            value={doubtSubject}
            onChange={(e) => setDoubtSubject(e.target.value)}
            placeholder="Subject / Topic"
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <textarea
          required
          rows={2}
          value={doubtQuestion}
          onChange={(e) => setDoubtQuestion(e.target.value)}
          placeholder="Write your doubt..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
        />

        {aiAnswer && (
          <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-slate-800 whitespace-pre-line">
            <div className="font-extrabold text-indigo-950 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>GCC AI Tutor Draft Answer:</span>
            </div>
            {aiAnswer}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors"
          >
            Submit to Faculty
          </button>
          <button
            type="button"
            disabled={aiLoading}
            onClick={handleAskAiInstant}
            className="px-5 py-2.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 disabled:opacity-60 text-amber-400 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{aiLoading ? 'Thinking...' : 'Get Instant AI Answer'}</span>
          </button>
        </div>
      </form>

      <div className="space-y-2.5 pt-3 border-t border-slate-200">
        {state.doubts.map((d) => (
          <div key={d.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div className="font-bold text-indigo-950">
              To: {d.teacher} ({d.subject})
            </div>
            <div className="font-semibold text-slate-800 mt-1">{d.question}</div>
            {d.reply ? (
              <div className="mt-2 p-2.5 rounded-lg bg-emerald-50 text-emerald-900">
                <strong>Reply:</strong> {d.reply}
              </div>
            ) : (
              <div className="mt-1 text-amber-700 font-bold">Waiting for reply...</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

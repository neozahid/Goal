import React, { useState } from 'react';
import { BookCheck, Plus, Sparkles, Trash2 } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import type { SyllabusItem } from '../../../types/portal';

const BATCH_OPTIONS = [
  'Class 6th–7th Tuition',
  'Class 8th Foundation',
  'Class 9th Foundation',
  'Class 10th JAC/CBSE',
  'Class 11th Science (PCB)',
  'Class 12th Science (PCM)',
  'Class 12th Science (PCB)',
];

export function AdminSyllabusTab() {
  const { state, saveItem, deleteItem, showToast } = usePortal();

  const [batch, setBatch] = useState('Class 10th JAC/CBSE');
  const [subject, setSubject] = useState('Mathematics');
  const [chapter, setChapter] = useState('');
  const [faculty, setFaculty] = useState(state.faculty[0]?.name || 'Md Jamshed Sir');
  const [status, setStatus] = useState<SyllabusItem['status']>('In Progress');
  const [progressPct, setProgressPct] = useState(50);
  const [notes, setNotes] = useState('');

  // AI Lesson Plan Generator
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPlan, setAiPlan] = useState('');

  const handleAddChapter = (e: React.FormEvent) => {
    e.preventDefault();
    const item: SyllabusItem = {
      id: `sy${Date.now()}`,
      batch,
      subject: subject.trim(),
      chapter: chapter.trim(),
      faculty,
      status,
      progressPct: status === 'Completed' ? 100 : status === 'Planned' ? 0 : progressPct,
      notes: notes.trim(),
    };
    saveItem('syllabus', item);
    setChapter('');
    setNotes('');
    showToast(`Added "${item.chapter}" to syllabus tracker!`);
  };

  const handleGenerateLessonPlan = async () => {
    if (!chapter.trim()) {
      showToast('Enter a Chapter Name first to generate an AI Lesson Plan!', 'error');
      return;
    }
    setAiLoading(true);
    setAiPlan('');
    try {
      const res = await fetch('/api/ai/lesson-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ batch, subject, chapter: chapter.trim() }),
      });
      const data = (await res.json()) as { plan?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to generate lesson plan');
      setAiPlan(data.plan || '');
      showToast('AI Lesson Plan & Homework ready!');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to generate lesson plan right now.',
        'error',
      );
    } finally {
      setAiLoading(false);
    }
  };

  const updateProgress = (item: SyllabusItem, nextStatus: SyllabusItem['status']) => {
    saveItem('syllabus', {
      ...item,
      status: nextStatus,
      progressPct:
        nextStatus === 'Completed' ? 100 : nextStatus === 'Planned' ? 0 : 60,
    });
    showToast(`${item.chapter} marked ${nextStatus}`);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Add Chapter & AI Lesson Planner */}
      <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-2">
          <BookCheck className="w-5 h-5 text-indigo-950" />
          <h3 className="font-extrabold text-base text-slate-950">
            Add Chapter &amp; AI Lesson Plan
          </h3>
        </div>

        <form onSubmit={handleAddChapter} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <select
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
            >
              {BATCH_OPTIONS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>

          <input
            required
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            placeholder="Chapter Name (e.g. Quadratic Equations)"
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />

          <div className="grid grid-cols-3 gap-2">
            <select
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white"
            >
              {state.faculty.map((f) => (
                <option key={f.id} value={f.name}>
                  {f.name}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as SyllabusItem['status'])}
              className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white"
            >
              <option value="Planned">Planned</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
            <input
              type="number"
              min={0}
              max={100}
              value={progressPct}
              onChange={(e) => setProgressPct(Number(e.target.value))}
              placeholder="%"
              className="px-2.5 py-2 rounded-xl border border-slate-300 font-mono"
            />
          </div>

          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Teaching notes / DPP info (optional)"
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-indigo-950 text-amber-400 font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save Chapter</span>
            </button>
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleGenerateLessonPlan}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-extrabold inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{aiLoading ? 'Generating...' : 'AI Lesson Plan'}</span>
            </button>
          </div>
        </form>

        {aiPlan && (
          <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-slate-800 whitespace-pre-line">
            <div className="font-extrabold text-indigo-950 mb-1">
              AI Teaching &amp; Homework Plan:
            </div>
            {aiPlan}
          </div>
        )}
      </div>

      {/* Syllabus List */}
      <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div>
          <h3 className="font-extrabold text-base text-slate-950">
            Batch Syllabus Completion ({(state.syllabus || []).length} Chapters)
          </h3>
          <p className="text-xs text-slate-500">
            Update status anytime — students can view chapter completion in their dashboard.
          </p>
        </div>

        <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
          {(state.syllabus || []).map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-indigo-900">
                    {item.batch} · {item.subject} · {item.faculty}
                  </div>
                  <div className="font-extrabold text-sm text-slate-950 mt-0.5">
                    {item.chapter}
                  </div>
                  {item.notes && <div className="text-slate-600 mt-0.5">{item.notes}</div>}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={item.status}
                    onChange={(e) =>
                      updateProgress(item, e.target.value as SyllabusItem['status'])
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-bold"
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteItem('syllabus', item.id)}
                    className="text-red-600 p-1 hover:bg-red-50 rounded"
                    aria-label="Delete chapter"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 tabular-nums">
                <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      item.status === 'Completed'
                        ? 'bg-emerald-600'
                        : item.status === 'In Progress'
                          ? 'bg-amber-500'
                          : 'bg-slate-400'
                    }`}
                    style={{ width: `${item.progressPct}%` }}
                  />
                </div>
                <span className="font-mono font-bold text-slate-700 w-10 text-right">
                  {item.progressPct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

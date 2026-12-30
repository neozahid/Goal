import React, { useState } from 'react';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import type { CbtQuestion, CbtTest } from '../../../types/portal';

export function AdminCbtManagerTab() {
  const { state, saveItem, deleteItem, showToast } = usePortal();

  const [selectedTestId, setSelectedTestId] = useState(state.tests[0]?.id || '');
  const [newTitle, setNewTitle] = useState('');
  const [newDuration, setNewDuration] = useState(20);
  const [newPos, setNewPos] = useState(4);
  const [newNeg, setNewNeg] = useState(1);

  // Manual question form
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [expText, setExpText] = useState('');

  // Gemini AI generator
  const [aiTopic, setAiTopic] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  const activeTest =
    state.tests.find((t) => t.id === selectedTestId) || state.tests[0] || null;

  const handleCreateTest = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `cbt${Date.now()}`;
    const nextTest: CbtTest = {
      id,
      title: newTitle.trim(),
      durationMins: Number(newDuration) || 20,
      posMark: Number(newPos) || 4,
      negMark: Number(newNeg) || 0,
      questions: [],
    };
    saveItem('tests', nextTest);
    setSelectedTestId(id);
    setNewTitle('');
    showToast(`Created CBT Test "${nextTest.title}"!`);
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTest) return;
    const question: CbtQuestion = {
      q: qText.trim(),
      opts: [optA.trim(), optB.trim(), optC.trim(), optD.trim()],
      ans: correctIdx,
      exp: expText.trim() || 'Refer to NCERT / GCC class notes.',
    };
    saveItem('tests', {
      ...activeTest,
      questions: [...activeTest.questions, question],
    });
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setExpText('');
    showToast('Question added to CBT test!');
  };

  const handleAiGenerateMcqs = async () => {
    if (!activeTest || !aiTopic.trim()) {
      showToast('Select a test and enter a topic first!', 'error');
      return;
    }
    setAiGenerating(true);
    try {
      const res = await fetch('/api/ai/generate-mcqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: aiTopic.trim(), count: 5 }),
      });
      const data = (await res.json()) as { questions?: CbtQuestion[]; error?: string };
      if (!res.ok) throw new Error(data.error || 'AI generation failed');
      const valid = (data.questions || []).filter(
        (q) => q.q && Array.isArray(q.opts) && q.opts.length === 4,
      );
      if (valid.length === 0) throw new Error('No valid MCQs returned');
      saveItem('tests', {
        ...activeTest,
        questions: [...activeTest.questions, ...valid],
      });
      setAiTopic('');
      showToast(`Added ${valid.length} AI-generated MCQs to "${activeTest.title}"!`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to generate MCQs right now.',
        'error',
      );
    } finally {
      setAiGenerating(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Left: Test List & New Test Form */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h3 className="font-extrabold text-base text-slate-950">CBT Test Series</h3>
          <div className="space-y-2">
            {state.tests.map((t) => (
              <div
                key={t.id}
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-2 ${
                  activeTest?.id === t.id
                    ? 'bg-indigo-950 text-white border-indigo-950'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedTestId(t.id)}
                  className="text-left flex-1 min-w-0"
                >
                  <div className="font-bold text-xs truncate">{t.title}</div>
                  <div
                    className={`text-[11px] tabular-nums ${
                      activeTest?.id === t.id ? 'text-amber-300' : 'text-slate-500'
                    }`}
                  >
                    {t.questions.length} Qs · {t.durationMins} mins · +{t.posMark}/-{t.negMark}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteItem('tests', t.id);
                    showToast('Test deleted', 'info');
                  }}
                  aria-label="Delete test"
                  className="p-1.5 rounded-lg hover:bg-red-600 hover:text-white transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <h3 className="font-extrabold text-sm text-slate-950 mb-3">Create New CBT Test</h3>
          <form onSubmit={handleCreateTest} className="space-y-3 text-xs">
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Test Title (e.g. JAC 10th Science Pre-Board)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  Mins
                </label>
                <input
                  type="number"
                  min={1}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  +Mark
                </label>
                <input
                  type="number"
                  min={1}
                  value={newPos}
                  onChange={(e) => setNewPos(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  -Mark
                </label>
                <input
                  type="number"
                  min={0}
                  value={newNeg}
                  onChange={(e) => setNewNeg(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-950 text-amber-400 font-bold"
            >
              Create CBT Test
            </button>
          </form>
        </div>
      </div>

      {/* Right: AI Generator + Manual Question Adder + Question List */}
      <div className="lg:col-span-7 space-y-5">
        <div className="p-4 rounded-2xl bg-indigo-950 text-white space-y-2.5 text-xs">
          <div className="font-extrabold text-amber-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>AI MCQ Generator (Classes 6th–12th · JAC / CBSE / NCERT)</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="Topic (e.g. Class 10 Trigonometry / Electrostatics)"
              className="flex-1 px-3 py-2 rounded-xl bg-white text-slate-950"
            />
            <button
              type="button"
              disabled={aiGenerating || !activeTest}
              onClick={handleAiGenerateMcqs}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-extrabold shrink-0"
            >
              {aiGenerating ? 'Generating...' : 'Generate 5 MCQs'}
            </button>
          </div>
        </div>

        {activeTest ? (
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-5">
            <h3 className="font-extrabold text-base text-slate-950">
              Add Question to: {activeTest.title}
            </h3>

            <form onSubmit={handleAddQuestion} className="space-y-3 text-xs">
              <textarea
                required
                rows={2}
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Question statement..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
              <div className="grid sm:grid-cols-2 gap-2">
                <input
                  required
                  value={optA}
                  onChange={(e) => setOptA(e.target.value)}
                  placeholder="Option A"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
                <input
                  required
                  value={optB}
                  onChange={(e) => setOptB(e.target.value)}
                  placeholder="Option B"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
                <input
                  required
                  value={optC}
                  onChange={(e) => setOptC(e.target.value)}
                  placeholder="Option C"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
                <input
                  required
                  value={optD}
                  onChange={(e) => setOptD(e.target.value)}
                  placeholder="Option D"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                <select
                  value={correctIdx}
                  onChange={(e) => setCorrectIdx(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value={0}>Correct Option: A</option>
                  <option value={1}>Correct Option: B</option>
                  <option value={2}>Correct Option: C</option>
                  <option value={3}>Correct Option: D</option>
                </select>
                <input
                  value={expText}
                  onChange={(e) => setExpText(e.target.value)}
                  placeholder="Short explanation (optional)"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-950 text-amber-400 font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Question</span>
              </button>
            </form>

            <div className="space-y-2.5 pt-3 border-t border-slate-200 max-h-[340px] overflow-y-auto">
              {activeTest.questions.map((q, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-slate-950">
                      Q{idx + 1}. {q.q}
                    </div>
                    <div className="text-emerald-700 font-semibold mt-0.5">
                      Ans: {String.fromCharCode(65 + q.ans)} ({q.opts[q.ans]})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      saveItem('tests', {
                        ...activeTest,
                        questions: activeTest.questions.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg self-start"
                    aria-label="Delete question"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-xs text-slate-500">
            Create or select a CBT test on the left to add questions.
          </div>
        )}
      </div>
    </div>
  );
}

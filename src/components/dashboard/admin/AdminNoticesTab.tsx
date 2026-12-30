import React, { useState } from 'react';
import { Copy, Sparkles, Trash2 } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import type { Notice, Topper } from '../../../types/portal';

export function AdminNoticesTab() {
  const { state, saveItem, deleteItem, showToast } = usePortal();

  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeTitleHi, setNoticeTitleHi] = useState('');
  const [noticeCat, setNoticeCat] = useState('Notice');

  // AI Notice Drafter
  const [aiBrief, setAiBrief] = useState('');
  const [aiDrafting, setAiDrafting] = useState(false);
  const [whatsappDraft, setWhatsappDraft] = useState('');

  // Toppers
  const [topperName, setTopperName] = useState('');
  const [topperExam, setTopperExam] = useState('JAC Class 10th Board');
  const [topperScore, setTopperScore] = useState('');
  const [topperRank, setTopperRank] = useState('');

  const handleAiDraft = async () => {
    if (!aiBrief.trim()) {
      showToast('Write a 1-line notice topic first!', 'error');
      return;
    }
    setAiDrafting(true);
    try {
      const res = await fetch('/api/ai/draft-notice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiBrief.trim(), category: noticeCat }),
      });
      const data = (await res.json()) as {
        title?: string;
        titleHi?: string;
        whatsappBroadcast?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'AI drafting failed');
      setNoticeTitle(data.title || '');
      setNoticeTitleHi(data.titleHi || '');
      setWhatsappDraft(data.whatsappBroadcast || '');
      showToast('Bilingual notice & WhatsApp broadcast drafted!');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to draft notice right now.',
        'error',
      );
    } finally {
      setAiDrafting(false);
    }
  };

  const handleAddNotice = (e: React.FormEvent) => {
    e.preventDefault();
    const n: Notice = {
      id: `n${Date.now()}`,
      title: noticeTitle.trim(),
      titleHi: noticeTitleHi.trim() || noticeTitle.trim(),
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      category: noticeCat,
    };
    saveItem('notices', n);
    setNoticeTitle('');
    setNoticeTitleHi('');
    setAiBrief('');
    showToast('Notice published to live website ticker!');
  };

  const handleAddTopper = (e: React.FormEvent) => {
    e.preventDefault();
    const tp: Topper = {
      id: `t${Date.now()}`,
      name: topperName.trim(),
      exam: topperExam.trim(),
      score: topperScore.trim(),
      rank: topperRank.trim(),
      year: '2026',
    };
    saveItem('toppers', tp);
    setTopperName('');
    setTopperScore('');
    setTopperRank('');
    showToast('Topper added to Hall of Merit!');
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Notices + AI Drafter */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-extrabold text-base text-slate-950">
          Campus Notice Board &amp; AI Bilingual Drafter
        </h3>

        <div className="p-4 rounded-xl bg-indigo-950 text-white space-y-2.5 text-xs">
          <div className="font-extrabold text-amber-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>AI Bilingual Notice + WhatsApp Broadcast Drafter</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={aiBrief}
              onChange={(e) => setAiBrief(e.target.value)}
              placeholder="e.g. Sunday 9 AM mega test, bring admit card"
              className="flex-1 px-3 py-2 rounded-lg bg-white text-slate-950"
            />
            <button
              type="button"
              disabled={aiDrafting}
              onClick={handleAiDraft}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-extrabold shrink-0"
            >
              {aiDrafting ? 'Drafting...' : 'Draft EN + हिंदी'}
            </button>
          </div>
        </div>

        <form onSubmit={handleAddNotice} className="space-y-2.5 text-xs">
          <input
            required
            value={noticeTitle}
            onChange={(e) => setNoticeTitle(e.target.value)}
            placeholder="Notice in English"
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
          <input
            value={noticeTitleHi}
            onChange={(e) => setNoticeTitleHi(e.target.value)}
            placeholder="Notice in Hindi (हिंदी)"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 font-hindi"
          />
          <div className="flex gap-2">
            <select
              value={noticeCat}
              onChange={(e) => setNoticeCat(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
            >
              <option>Notice</option>
              <option>Exam Result</option>
              <option>New Batch</option>
              <option>Scholarship</option>
            </select>
            <button
              type="submit"
              className="flex-1 py-2 rounded-xl bg-indigo-950 text-amber-400 font-bold"
            >
              Publish Notice
            </button>
          </div>
        </form>

        {whatsappDraft && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-2">
            <div className="flex items-center justify-between font-bold text-emerald-900">
              <span>WhatsApp Parent Broadcast Message</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(whatsappDraft);
                  showToast('Copied WhatsApp broadcast!');
                }}
                className="px-2.5 py-1 rounded bg-white border border-emerald-300 inline-flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </button>
            </div>
            <p className="text-slate-700 whitespace-pre-line">{whatsappDraft}</p>
          </div>
        )}

        <div className="space-y-2 pt-2 border-t border-slate-200 max-h-64 overflow-y-auto">
          {state.notices.map((n) => (
            <div
              key={n.id}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between gap-2"
            >
              <div>
                <div className="font-bold text-slate-950">{n.title}</div>
                <div className="font-hindi text-slate-600 mt-0.5">{n.titleHi}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {n.category} · {n.date}
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteItem('notices', n.id)}
                className="text-red-600 p-1 self-start"
                aria-label="Delete notice"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Toppers Hall of Merit */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-extrabold text-base text-slate-950">Toppers Hall of Merit</h3>
        <form onSubmit={handleAddTopper} className="space-y-2.5 text-xs">
          <input
            required
            value={topperName}
            onChange={(e) => setTopperName(e.target.value)}
            placeholder="Topper Name"
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
          <input
            required
            value={topperExam}
            onChange={(e) => setTopperExam(e.target.value)}
            placeholder="Exam (e.g. JAC Class 10th)"
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              value={topperScore}
              onChange={(e) => setTopperScore(e.target.value)}
              placeholder="Score (e.g. 98.4%)"
              className="px-3 py-2 rounded-xl border border-slate-300"
            />
            <input
              required
              value={topperRank}
              onChange={(e) => setTopperRank(e.target.value)}
              placeholder="Rank (e.g. District #1)"
              className="px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-red-600 text-white font-bold"
          >
            Add Topper
          </button>
        </form>
        <div className="space-y-2 pt-2 border-t border-slate-200 max-h-80 overflow-y-auto">
          {state.toppers.map((tp) => (
            <div
              key={tp.id}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between gap-2"
            >
              <div>
                <div className="font-bold">
                  {tp.name} — {tp.score}
                </div>
                <div className="text-[11px] text-slate-500">
                  {tp.exam} · {tp.rank}
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteItem('toppers', tp.id)}
                className="text-red-600 p-1"
                aria-label="Delete topper"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

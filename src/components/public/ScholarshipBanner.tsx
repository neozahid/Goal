import React, { useEffect, useState } from 'react';
import { Bell, Calendar } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { TRANSLATIONS } from '../../data/translations';

function getCountdownParts() {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 4, 10, 0, 0);
  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

export function ScholarshipBanner() {
  const { state, language, openEnquiryModal } = usePortal();
  const t = TRANSLATIONS[language];
  const [noticeIdx, setNoticeIdx] = useState(0);
  const [countdown, setCountdown] = useState(getCountdownParts);

  useEffect(() => {
    const noticeTimer = window.setInterval(() => {
      setNoticeIdx((prev) =>
        state.notices.length > 0 ? (prev + 1) % state.notices.length : 0,
      );
    }, 4500);
    const clockTimer = window.setInterval(() => {
      setCountdown(getCountdownParts());
    }, 1000);

    return () => {
      window.clearInterval(noticeTimer);
      window.clearInterval(clockTimer);
    };
  }, [state.notices.length]);

  const activeNotice = state.notices[noticeIdx] || state.notices[0];

  return (
    <section className="bg-indigo-950 text-white border-b border-indigo-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">
        {/* Live Notice Board Row */}
        {activeNotice && (
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-indigo-900 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <Bell className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-bold text-amber-300 shrink-0">
                {activeNotice.category}
              </span>
              <span aria-hidden="true" className="text-indigo-400">
                ·
              </span>
              <span
                className={`truncate font-medium text-slate-100 ${
                  language === 'hi' ? 'font-hindi' : ''
                }`}
              >
                {language === 'hi' ? activeNotice.titleHi : activeNotice.title}
              </span>
            </div>
            <div className="flex items-center gap-2 text-indigo-300 shrink-0 tabular-nums">
              <Calendar className="w-3.5 h-3.5" />
              <span>{activeNotice.date}</span>
            </div>
          </div>
        )}

        {/* Scholarship Test Countdown Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2
              className={`text-base sm:text-lg font-extrabold text-amber-300 ${
                language === 'hi' ? 'font-hindi' : ''
              }`}
            >
              {t.scholarshipTitle}
            </h2>
            <p
              className={`text-xs text-indigo-200 ${
                language === 'hi' ? 'font-hindi' : ''
              }`}
            >
              {t.scholarshipSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 font-mono tabular-nums text-xs">
              <div className="px-3 py-1.5 rounded-lg bg-indigo-900 border border-indigo-800 text-center">
                <div className="text-sm font-bold text-white">
                  {String(countdown.days).padStart(2, '0')}d
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-indigo-900 border border-indigo-800 text-center">
                <div className="text-sm font-bold text-white">
                  {String(countdown.hours).padStart(2, '0')}h
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-indigo-900 border border-indigo-800 text-center">
                <div className="text-sm font-bold text-white">
                  {String(countdown.mins).padStart(2, '0')}m
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-indigo-900 border border-indigo-800 text-center">
                <div className="text-sm font-bold text-amber-300">
                  {String(countdown.secs).padStart(2, '0')}s
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openEnquiryModal('GCC Pratibha Khoj Scholarship Test')}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0"
            >
              {t.scholarshipCta}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

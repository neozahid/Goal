import React, { useState } from 'react';
import { ArrowRight, BookOpenCheck, Languages } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { HERO_CLASSROOM_IMAGE } from '../../data/seedData';
import { TRANSLATIONS } from '../../data/translations';
import type { UserRole } from '../../types/portal';

const QUICK_PORTALS: Array<{ role: UserRole; label: string }> = [
  { role: 'student', label: 'Student Portal' },
  { role: 'parent', label: 'Parent Report' },
  { role: 'staff', label: 'Staff / QR' },
  { role: 'admin', label: 'Admin Office' },
];

export function HeroSection() {
  const { language, setLanguage, openLoginModal, openEnquiryModal } = usePortal();
  const t = TRANSLATIONS[language];
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section id="top" className="bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-12 sm:pb-16 space-y-8">
        {/* Sub-header workspace utility bar (Language + Direct Role Entry) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-600 font-medium">
            <span className="font-bold text-indigo-950">GCC Panki</span>
            <span aria-hidden="true">·</span>
            <span>{t.heroEyebrow}</span>
            <span aria-hidden="true">·</span>
            <span className="font-hindi font-bold text-amber-700">शून्य से शिखर तक</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                  language === 'en'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                <span>EN</span>
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold font-hindi transition-colors whitespace-nowrap shrink-0 ${
                  language === 'hi'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                हिंदी
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
              {QUICK_PORTALS.map((item) => (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => openLoginModal(item.role)}
                  className="px-2.5 py-1 rounded-md text-xs font-semibold text-slate-700 hover:bg-indigo-950 hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main 2-column Hero Split */}
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <h1
              className={`text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.12] ${
                language === 'hi' ? 'font-hindi' : ''
              }`}
            >
              {t.heroHeadline}
            </h1>

            <p
              className={`text-base text-slate-600 leading-relaxed max-w-xl ${
                language === 'hi' ? 'font-hindi' : ''
              }`}
            >
              {t.heroSub}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => openEnquiryModal('Free Demo Class')}
                className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.heroCtaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#results"
                className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-indigo-950 text-slate-900 text-sm font-bold transition-colors whitespace-nowrap shrink-0"
              >
                {t.heroCtaSecondary}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-500">
              <span>Classes 6th–12th (JAC &amp; CBSE)</span>
              <span aria-hidden="true">·</span>
              <span>Daily Homework &amp; Doubt Support</span>
              <span aria-hidden="true">·</span>
              <span>Weekly Class Tests</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 bg-indigo-950 relative">
              {!heroImgFailed ? (
                <img
                  src={HERO_CLASSROOM_IMAGE}
                  alt="Goal Coaching Centre Panki Palamu tuition classroom session"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover aspect-[16/9]"
                />
              ) : (
                <div className="w-full h-full min-h-[280px] bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 flex flex-col items-center justify-center p-8 text-center text-white">
                  <BookOpenCheck className="w-12 h-12 text-amber-400 mb-3" />
                  <div className="text-lg font-extrabold">Goal Coaching Centre, Panki, Palamu</div>
                  <div className="text-xs text-slate-300 mt-1">
                    Academic Tuition Centre · Classes 6th–12th (JAC &amp; CBSE)
                  </div>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent p-5 text-white">
                <div className="text-xs font-semibold text-amber-300">
                  Panki, Palamu · Academic Tuition Batches &amp; Weekly Chapter Tests
                </div>
                <div className="text-sm font-bold mt-0.5">
                  Guided by Md Jamshed Sir, Nitish Sir, Md Danish Sir &amp; Awaish Sir
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Proof Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 tabular-nums">
          {t.stats.map((stat, idx) => (
            <div
              key={idx}
              className="bg-white p-5 rounded-xl border border-slate-200"
            >
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-950">
                {stat.value}
              </div>
              <div
                className={`text-xs font-medium text-slate-600 mt-1 ${
                  language === 'hi' ? 'font-hindi' : ''
                }`}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

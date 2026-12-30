import React from 'react';
import { usePortal } from '../../context/PortalContext';
import { GccLogo } from '../common/GccLogo';
import { PWAInstallButton } from '../common/PWAControls';

export function Navbar() {
  const { openLoginModal } = usePortal();

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
        >
          <GccLogo size={34} />
          <span>Goal Coaching Centre</span>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600"
        >
          <a
            href="#results"
            className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Results
          </a>
          <a
            href="#courses"
            className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Courses
          </a>
          <a
            href="#toppers"
            className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Toppers
          </a>
          <a
            href="#faculty"
            className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Faculty
          </a>
          <a
            href="#contact"
            className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: Primary action CTA + PWA Install */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={() => openLoginModal('student')}
            className="px-4 py-2 rounded-lg bg-indigo-950 hover:bg-red-600 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
          >
            Portal Login
          </button>
        </div>
      </div>
    </header>
  );
}

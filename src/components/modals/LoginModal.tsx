import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { FACULTY_IMAGES } from '../../data/seedData';
import type { UserRole } from '../../types/portal';
import { GccLogo } from '../common/GccLogo';

const ROLES: Array<{ id: UserRole; label: string }> = [
  { id: 'admin', label: 'Admin' },
  { id: 'staff', label: 'Staff' },
  { id: 'student', label: 'Student' },
  { id: 'parent', label: 'Parent' },
];

export function LoginModal() {
  const {
    state,
    loginModalOpen,
    loginDefaultRole,
    closeLoginModal,
    loginUser,
    showToast,
  } = usePortal();

  const [role, setRole] = useState<UserRole>('student');
  const [userInput, setUserInput] = useState('');
  const [passInput, setPassInput] = useState('');

  const applyDemoCreds = (targetRole: UserRole, customUser?: string) => {
    setRole(targetRole);
    if (targetRole === 'admin') {
      setUserInput('jamshed');
      setPassInput('admin123');
    } else if (targetRole === 'staff') {
      setUserInput(customUser || 'nitish');
      setPassInput('staff123');
    } else if (targetRole === 'parent') {
      setUserInput('GCC-2026-101');
      setPassInput('9876543210');
    } else {
      setUserInput('GCC-2026-101');
      setPassInput('student123');
    }
  };

  useEffect(() => {
    if (loginModalOpen) {
      applyDemoCreds(loginDefaultRole || 'student');
    }
  }, [loginModalOpen, loginDefaultRole]);

  if (!loginModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const u = userInput.trim();
    const p = passInput.trim();
    const ul = u.toLowerCase();

    if (role === 'admin') {
      const match = state.adminAccounts.find(
        (acc) =>
          acc.active &&
          (acc.username.toLowerCase() === ul || acc.email.toLowerCase() === ul) &&
          acc.password === p,
      );
      if (match) {
        const startTab = match.role === 'fee-admin' ? 'fees' : 'overview';
        loginUser(
          {
            role: 'admin',
            name: match.displayName,
            title: match.title,
            adminRole: match.role,
            banner: match.username === 'jamshed' ? FACULTY_IMAGES.jamshed : undefined,
          },
          startTab,
        );
        showToast(`Welcome, ${match.displayName}!`);
        return;
      }
    }

    if (role === 'staff' && p === 'staff123' && ['nitish', 'danish', 'awaish'].includes(ul)) {
      const staffMap: Record<string, { name: string; title: string; banner: string }> = {
        nitish: {
          name: 'Nitish Sir',
          title: 'Mathematics (Ulgulan Series)',
          banner: FACULTY_IMAGES.nitish,
        },
        danish: {
          name: 'Md Danish Sir',
          title: 'English & Grammar Faculty',
          banner: FACULTY_IMAGES.danish,
        },
        awaish: {
          name: 'Awaish Sir',
          title: 'NCERT Foundation Faculty',
          banner: FACULTY_IMAGES.awaish,
        },
      };
      loginUser({ role: 'staff', ...staffMap[ul] }, 'attendance');
      showToast(`Welcome, ${staffMap[ul].name}!`);
      return;
    }

    if (role === 'student') {
      const studentMatch =
        ul === 'student'
          ? state.students[0]
          : state.students.find((s) => s.id.toLowerCase() === ul);

      if (studentMatch && p === (studentMatch.password || 'student123')) {
        loginUser(
          {
            role: 'student',
            name: studentMatch.name,
            title: `Roll: ${studentMatch.id}`,
            studentId: studentMatch.id,
          },
          'overview',
        );
        showToast(`Welcome, ${studentMatch.name}!`);
        return;
      }
    }

    if (role === 'parent') {
      const cleanP = p.replace(/\s+/g, '');
      const studentForParent = state.students.find(
        (s) =>
          s.id.toLowerCase() === ul &&
          ((s.phone || '').replace(/\s+/g, '') === cleanP ||
            (s.parentPhone || '').replace(/\s+/g, '') === cleanP),
      );
      if (studentForParent) {
        loginUser(
          {
            role: 'parent',
            name: `${studentForParent.fatherName || 'Parent'} (Parent)`,
            title: `Child: ${studentForParent.name}`,
            studentId: studentForParent.id,
          },
          'report',
        );
        showToast(`Welcome, ${studentForParent.fatherName || 'Parent'}!`);
        return;
      }
    }

    showToast('Invalid credentials! Check Role tab or use 1-Click Demo.', 'error');
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative">
        <button
          type="button"
          onClick={closeLoginModal}
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
          aria-label="Close login modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <GccLogo size={46} />
          <div>
            <h3 className="font-extrabold text-lg text-slate-950 leading-tight">
              GCC Panki Portal Login
            </h3>
            <p className="text-xs font-hindi font-bold text-amber-600">शून्य से शिखर तक</p>
          </div>
        </div>

        {/* 4 Role Tabs */}
        <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1.5 rounded-xl mb-5">
          {ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => applyDemoCreds(r.id)}
              className={`py-2 rounded-lg text-[11px] font-bold transition-colors ${
                role === r.id
                  ? 'bg-indigo-950 text-amber-400 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {role === 'parent'
                ? 'Student Roll Number'
                : role === 'student'
                  ? 'Roll Number or "student"'
                  : 'Username'}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-950 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {role === 'parent' ? 'Registered Mobile Number' : 'Password'}
            </label>
            <input
              type={role === 'parent' ? 'text' : 'password'}
              required
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-950 focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-slate-900 space-y-1.5">
            {role === 'admin' && (
              <div className="space-y-1.5">
                <div className="font-bold">Authorized Admin Logins (1-Click Fill):</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setUserInput('jamshed');
                      setPassInput('admin123');
                    }}
                    className="px-2 py-1 rounded bg-white border border-amber-300 font-bold"
                  >
                    Director (jamshed / admin123)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserInput('dilshad');
                      setPassInput('fee123');
                    }}
                    className="px-2 py-1 rounded bg-white border border-amber-300 font-bold"
                  >
                    Fee Controller (dilshad / fee123)
                  </button>
                </div>
              </div>
            )}
            {role === 'staff' && (
              <div className="space-y-1">
                <div className="font-bold">1-Click Staff Fill (Pass: staff123):</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyDemoCreds('staff', 'nitish')}
                    className="px-2 py-1 rounded bg-white border border-amber-300 font-bold"
                  >
                    Nitish Sir
                  </button>
                  <button
                    type="button"
                    onClick={() => applyDemoCreds('staff', 'danish')}
                    className="px-2 py-1 rounded bg-white border border-amber-300 font-bold"
                  >
                    Md Danish Sir
                  </button>
                  <button
                    type="button"
                    onClick={() => applyDemoCreds('staff', 'awaish')}
                    className="px-2 py-1 rounded bg-white border border-amber-300 font-bold"
                  >
                    Awaish Sir
                  </button>
                </div>
              </div>
            )}
            {role === 'student' && (
              <div>
                Student Demo: <strong>GCC-2026-101</strong> (to 112) / <strong>student123</strong>
              </div>
            )}
            {role === 'parent' && (
              <div>
                Parent Demo: Roll <strong>GCC-2026-101</strong> / Mobile <strong>9876543210</strong>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-950 hover:bg-red-600 text-white font-extrabold text-sm shadow-md transition-colors"
          >
            Sign In as {ROLES.find((r) => r.id === role)?.label}
          </button>
        </form>
      </div>
    </div>
  );
}

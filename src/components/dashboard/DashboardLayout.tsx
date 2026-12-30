import React from 'react';
import {
  Award,
  BookCheck,
  BookOpen,
  CalendarClock,
  CheckSquare,
  ClipboardCheck,
  DollarSign,
  FileBadge,
  FileSpreadsheet,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Layers,
  LogOut,
  Megaphone,
  QrCode,
  Settings,
  ShieldCheck,
  Upload,
  UserPlus,
  Users,
  Youtube,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import type { UserRole } from '../../types/portal';
import { GccLogo } from '../common/GccLogo';
import { PWAInstallButton } from '../common/PWAControls';
import { AdminPortal } from './AdminPortal';
import { ParentPortal } from './ParentPortal';
import { StaffPortal } from './StaffPortal';
import { StudentPortal } from './StudentPortal';

interface NavTab {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_TABS: Record<UserRole, NavTab[]> = {
  admin: [
    { id: 'overview', label: 'Command Center', icon: LayoutDashboard },
    { id: 'admissions', label: 'Online Admissions', icon: UserPlus },
    { id: 'students', label: 'Students ERP', icon: Users },
    { id: 'academics', label: 'Classes & Exams', icon: Layers },
    { id: 'attendance', label: 'Attendance & Bio', icon: CheckSquare },
    { id: 'fees', label: 'Fees & Expenses', icon: DollarSign },
    { id: 'results', label: 'Exam Results', icon: FileSpreadsheet },
    { id: 'report-cards', label: 'Report Card Maker', icon: FileBadge },
    { id: 'cbt', label: 'CBT & AI MCQs', icon: ClipboardCheck },
    { id: 'courses', label: 'Courses & Timetable', icon: CalendarClock },
    { id: 'syllabus', label: 'Syllabus & AI Plan', icon: BookCheck },
    { id: 'faculty', label: 'Faculty Team', icon: GraduationCap },
    { id: 'content', label: 'PYQ & Videos', icon: Upload },
    { id: 'enquiries', label: 'Enquiries & Doubts', icon: HelpCircle },
    { id: 'notices', label: 'AI Notices & Toppers', icon: Megaphone },
    { id: 'certificates', label: 'Certificates & Bulk Print', icon: Award },
    { id: 'audit', label: 'Audit Log', icon: ShieldCheck },
    { id: 'settings', label: 'Settings & Admins', icon: Settings },
  ],
  staff: [
    { id: 'attendance', label: 'QR Attendance', icon: QrCode },
    { id: 'marks', label: 'Exam Marks', icon: FileSpreadsheet },
    { id: 'upload', label: 'Upload PYQ / Video', icon: Upload },
    { id: 'doubts', label: 'Student Doubts', icon: HelpCircle },
  ],
  student: [
    { id: 'overview', label: 'My ID & Overview', icon: LayoutDashboard },
    { id: 'results', label: 'Exam Results', icon: Award },
    { id: 'cbt', label: 'Online CBT Tests', icon: ClipboardCheck },
    { id: 'pyq', label: 'PYQ & Notes', icon: BookOpen },
    { id: 'videos', label: 'Video Classroom', icon: Youtube },
    { id: 'docs', label: 'Receipts & Admit', icon: FileSpreadsheet },
    { id: 'doubts', label: 'Ask a Doubt', icon: HelpCircle },
  ],
  parent: [
    { id: 'report', label: 'Progress Report', icon: Award },
    { id: 'fees', label: 'Fee Status', icon: DollarSign },
  ],
};

export function DashboardLayout() {
  const { currentUser, activeDashTab, setActiveDashTab, logoutUser } = usePortal();
  if (!currentUser) return null;

  const tabs = ROLE_TABS[currentUser.role] || [];
  const activeTabLabel =
    tabs.find((t) => t.id === activeDashTab)?.label || tabs[0]?.label || 'Dashboard';

  return (
    <div className="no-print min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-indigo-950 text-white shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-indigo-900">
        <div className="p-5 border-b border-indigo-900 flex items-center gap-3">
          <GccLogo size={38} />
          <div className="min-w-0">
            <div className="font-extrabold text-sm truncate">GCC Panki</div>
            <div className="text-[11px] text-amber-300 font-semibold capitalize truncate">
              {currentUser.role} Workspace
            </div>
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeDashTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveDashTab(tab.id)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 text-left ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-indigo-100 hover:bg-indigo-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto hidden lg:block p-4 border-t border-indigo-900 space-y-3">
          <div className="text-xs">
            <div className="font-bold text-white truncate">{currentUser.name}</div>
            <div className="text-[11px] text-indigo-300 truncate">{currentUser.title}</div>
          </div>
          <button
            type="button"
            onClick={logoutUser}
            className="w-full py-2 px-3 rounded-xl bg-indigo-900 hover:bg-red-600 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Back to Public Site</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-slate-500 truncate">
            <span className="font-semibold text-slate-700 capitalize">
              {currentUser.role} Portal
            </span>
            <span aria-hidden="true"> / </span>
            <span className="font-extrabold text-slate-950">{activeTabLabel}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton compact />
            <span className="hidden sm:inline text-xs font-semibold text-slate-600">
              {currentUser.name}
            </span>
            <button
              type="button"
              onClick={logoutUser}
              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-red-600 hover:text-white text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {currentUser.role === 'admin' && <AdminPortal />}
          {currentUser.role === 'staff' && <StaffPortal />}
          {currentUser.role === 'student' && <StudentPortal />}
          {currentUser.role === 'parent' && <ParentPortal />}
        </main>
      </div>
    </div>
  );
}

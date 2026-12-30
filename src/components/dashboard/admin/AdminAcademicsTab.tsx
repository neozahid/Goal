import React, { useState } from 'react';
import { BookOpen, Calendar, Lock, Plus, Trash2 } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import type { Examination, SchoolClass } from '../../../types/portal';

export function AdminAcademicsTab() {
  const { state, currentUser, saveItem, deleteItem, showToast } = usePortal();
  const isSuperAdmin = currentUser?.adminRole !== 'fee-admin' && currentUser?.adminRole !== 'academic-admin';

  // Class form
  const [clsName, setClsName] = useState('');
  const [clsOrder, setClsOrder] = useState(state.classes.length + 1);
  const [clsSections, setClsSections] = useState('A, B');
  const [clsSubjects, setClsSubjects] = useState('Mathematics, Science, English');
  const [clsTeacher, setClsTeacher] = useState('Md Jamshed Sir');
  const [clsFee, setClsFee] = useState(800);

  // Examination form
  const [exmName, setExmName] = useState('');
  const [exmSession, setExmSession] = useState(state.settings.defaultSession);
  const [exmDate, setExmDate] = useState(new Date().toISOString().slice(0, 10));
  const [exmScope, setExmScope] = useState('All Batches');
  const [exmStatus, setExmStatus] = useState<Examination['status']>('Upcoming');

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    const item: SchoolClass = {
      id: `cls-${Date.now()}`,
      name: clsName.trim(),
      order: Number(clsOrder) || 1,
      sections: clsSections
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      defaultSubjects: clsSubjects
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      classTeacher: clsTeacher.trim(),
      monthlyFee: Number(clsFee) || 800,
    };
    saveItem('classes', item);
    setClsName('');
    setClsOrder(state.classes.length + 2);
    showToast(`Added class "${item.name}"!`);
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    const item: Examination = {
      id: `exm-${Date.now()}`,
      name: exmName.trim(),
      session: exmSession.trim() || state.settings.defaultSession,
      examDate: exmDate,
      classesScope: exmScope.trim() || 'All Batches',
      status: exmStatus,
    };
    saveItem('examinations', item);
    setExmName('');
    showToast(`Scheduled examination "${item.name}"!`);
  };

  const sortedClasses = [...state.classes].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      {/* Classes & Sections */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <div>
          <h3 className="font-extrabold text-lg text-slate-950 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-950" />
            <span>Classes, Sections &amp; Default Subjects</span>
          </h3>
          <p className="text-xs text-slate-500">
            Configure academic batches, sections, default report card subjects, class teachers, and standard monthly fee.
          </p>
        </div>

        <form onSubmit={handleAddClass} className="grid sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
          <input
            required
            value={clsName}
            onChange={(e) => setClsName(e.target.value)}
            placeholder="Class / Batch Name"
            className="px-3 py-2 rounded-xl border border-slate-300 lg:col-span-2"
          />
          <input
            value={clsSections}
            onChange={(e) => setClsSections(e.target.value)}
            placeholder="Sections (A, B)"
            className="px-3 py-2 rounded-xl border border-slate-300"
          />
          <input
            value={clsTeacher}
            onChange={(e) => setClsTeacher(e.target.value)}
            placeholder="Class Teacher"
            className="px-3 py-2 rounded-xl border border-slate-300"
          />
          <input
            type="number"
            value={clsFee}
            onChange={(e) => setClsFee(Number(e.target.value))}
            placeholder="Monthly Fee"
            className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-950 hover:bg-red-600 text-white font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Class</span>
          </button>
          <input
            value={clsSubjects}
            onChange={(e) => setClsSubjects(e.target.value)}
            placeholder="Default subjects (comma separated)"
            className="px-3 py-2 rounded-xl border border-slate-300 sm:col-span-2 lg:col-span-5"
          />
          <input
            type="number"
            value={clsOrder}
            onChange={(e) => setClsOrder(Number(e.target.value))}
            placeholder="Order"
            className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
          />
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse tabular-nums">
            <thead>
              <tr className="bg-slate-100 text-slate-600">
                <th className="p-2.5 border border-slate-200 w-12 text-center">#</th>
                <th className="p-2.5 border border-slate-200">Class / Batch</th>
                <th className="p-2.5 border border-slate-200">Sections</th>
                <th className="p-2.5 border border-slate-200">Default Subjects</th>
                <th className="p-2.5 border border-slate-200">Class Teacher</th>
                <th className="p-2.5 border border-slate-200 text-right">Fee/mo</th>
                <th className="p-2.5 border border-slate-200 text-center w-14">Del</th>
              </tr>
            </thead>
            <tbody>
              {sortedClasses.map((cls) => (
                <tr key={cls.id} className="hover:bg-slate-50">
                  <td className="p-2.5 border border-slate-200 text-center font-mono">
                    {cls.order}
                  </td>
                  <td className="p-2.5 border border-slate-200 font-bold text-slate-950">
                    {cls.name}
                  </td>
                  <td className="p-2.5 border border-slate-200">{cls.sections.join(', ')}</td>
                  <td className="p-2.5 border border-slate-200 text-slate-600">
                    {cls.defaultSubjects.join(', ')}
                  </td>
                  <td className="p-2.5 border border-slate-200">{cls.classTeacher}</td>
                  <td className="p-2.5 border border-slate-200 text-right font-bold">
                    ₹{cls.monthlyFee}
                  </td>
                  <td className="p-2.5 border border-slate-200 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        deleteItem('classes', cls.id);
                        showToast(`Removed ${cls.name}`, 'info');
                      }}
                      className="text-red-600 p-1"
                      aria-label={`Delete ${cls.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Examinations Registry */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <div>
          <h3 className="font-extrabold text-lg text-slate-950 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-600" />
            <span>Examinations Registry</span>
          </h3>
          <p className="text-xs text-slate-500">
            Schedule upcoming exams and track status. Completed examinations are locked for non-super-admins.
          </p>
        </div>

        <form onSubmit={handleAddExam} className="grid sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
          <input
            required
            value={exmName}
            onChange={(e) => setExmName(e.target.value)}
            placeholder="Exam Title (e.g. Unit Test 2)"
            className="px-3 py-2 rounded-xl border border-slate-300 lg:col-span-2"
          />
          <input
            value={exmSession}
            onChange={(e) => setExmSession(e.target.value)}
            placeholder="Session"
            className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
          />
          <input
            type="date"
            value={exmDate}
            onChange={(e) => setExmDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
          />
          <select
            value={exmStatus}
            onChange={(e) => setExmStatus(e.target.value as Examination['status'])}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
          >
            <option value="Upcoming">Upcoming</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Exam</span>
          </button>
          <input
            value={exmScope}
            onChange={(e) => setExmScope(e.target.value)}
            placeholder="Classes Scope (e.g. Class 10th & 12th)"
            className="px-3 py-2 rounded-xl border border-slate-300 sm:col-span-2 lg:col-span-6"
          />
        </form>

        <div className="space-y-2.5">
          {state.examinations.map((exm) => {
            const isLocked = exm.status === 'Completed' && !isSuperAdmin;
            return (
              <div
                key={exm.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-extrabold text-sm text-slate-950 flex items-center gap-2">
                    <span>{exm.name}</span>
                    {exm.status === 'Completed' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                        <Lock className="w-3 h-3" /> Finalized
                      </span>
                    )}
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    Session <strong className="font-mono">{exm.session}</strong> · Date:{' '}
                    <strong className="font-mono">{exm.examDate}</strong> · {exm.classesScope}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    disabled={isLocked}
                    value={exm.status}
                    onChange={(e) => {
                      saveItem('examinations', {
                        ...exm,
                        status: e.target.value as Examination['status'],
                      });
                      showToast(`Updated ${exm.name} status.`);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold disabled:opacity-60"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                  </select>
                  {!isLocked && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteItem('examinations', exm.id);
                        showToast(`Removed ${exm.name}`, 'info');
                      }}
                      className="text-red-600 p-1.5"
                      aria-label={`Delete ${exm.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

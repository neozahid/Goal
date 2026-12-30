import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  CheckCheck,
  Download,
  Edit3,
  FileSpreadsheet,
  Plus,
  Printer,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import { MONTHS } from '../../../data/seedData';
import type { Student } from '../../../types/portal';
import {
  downloadStudentImportTemplate,
  exportStudentsExcel,
  parseStudentsExcelFile,
} from '../../../utils/excelHelpers';
import { getLatestResult } from '../../../utils/portalHelpers';
import { StudentDossierModal } from '../../modals/StudentDossierModal';

const BATCH_OPTIONS = [
  'Class 6th–7th Tuition',
  'Class 8th Foundation',
  'Class 9th Foundation',
  'Class 10th JAC/CBSE',
  'Class 11th Science (PCM/PCB)',
  'Class 11th Science (PCB)',
  'Class 12th Science (PCM)',
  'Class 12th Science (PCB)',
];

export function AdminStudentsTab() {
  const { state, saveItem, deleteItem, showToast, triggerPrint } = usePortal();

  const [searchQuery, setSearchQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'absent' | 'fee-due' | 'low-att'>('all');
  const [dossierStudent, setDossierStudent] = useState<Student | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Bulk selection & promotion
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [promoteTargetBatch, setPromoteTargetBatch] = useState('Class 10th JAC/CBSE');
  const importFileRef = useRef<HTMLInputElement | null>(null);

  const handleImportExcel = async (file: File | undefined) => {
    if (!file) return;
    try {
      const rows = await parseStudentsExcelFile(file);
      if (rows.length === 0) {
        showToast('No valid student rows found in Excel/CSV file.', 'error');
        return;
      }
      let nextSuffix = state.students.reduce((max, s) => {
        const n = Number(s.id.split('-').pop() || '100');
        return Number.isFinite(n) && n > max ? n : max;
      }, 100);
      rows.forEach((row) => {
        nextSuffix += 1;
        const id = `GCC-2026-${nextSuffix}`;
        const feeMonths: Record<string, boolean> = {};
        MONTHS.forEach((m) => {
          feeMonths[m] = false;
        });
        const stu: Student = {
          id,
          name: row.name,
          fatherName: row.fatherName,
          motherName: row.motherName,
          admissionNo: row.admissionNo || `ADM-2026-${nextSuffix}`,
          batch: row.batch,
          section: row.section || 'A',
          gender: row.gender,
          session: state.settings.defaultSession,
          status: 'Active',
          phone: row.phone,
          parentPhone: row.phone,
          password: 'student123',
          feeAmount:
            row.feeAmount ||
            (row.batch.includes('12th')
              ? 1200
              : row.batch.includes('11th')
                ? 1100
                : row.batch.includes('6th')
                  ? 600
                  : 800),
          feeMonths,
          attendance: 100,
          todayStatus: 'Present',
          attendanceLog: ['Imported from Excel'],
          examResults: [],
        };
        saveItem('students', stu);
      });
      showToast(`Imported ${rows.length} student(s) from ${file.name}!`);
    } catch {
      showToast('Failed to parse Excel/CSV file.', 'error');
    } finally {
      if (importFileRef.current) importFileRef.current.value = '';
    }
  };

  // Add Student state
  const [newName, setNewName] = useState('');
  const [newFather, setNewFather] = useState('');
  const [newBatch, setNewBatch] = useState('Class 10th JAC/CBSE');
  const [newPhone, setNewPhone] = useState('');
  const [newFee, setNewFee] = useState(800);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.students.filter((s) => {
      if (batchFilter !== 'all' && s.batch !== batchFilter) return false;
      if (statusFilter === 'absent' && s.todayStatus !== 'Absent') return false;
      if (statusFilter === 'low-att' && s.attendance >= 88) return false;
      if (statusFilter === 'fee-due') {
        const unpaid = MONTHS.some((m) => !s.feeMonths?.[m]);
        if (!unpaid) return false;
      }
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.fatherName.toLowerCase().includes(q) ||
        s.phone.includes(q)
      );
    });
  }, [batchFilter, searchQuery, state.students, statusFilter]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = filteredStudents.map((s) => s.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : visibleIds);
  };

  const handleBulkPromote = () => {
    if (selectedIds.length === 0) return;
    selectedIds.forEach((id) => {
      const stu = state.students.find((s) => s.id === id);
      if (stu) saveItem('students', { ...stu, batch: promoteTargetBatch });
    });
    showToast(`Transferred ${selectedIds.length} students to ${promoteTargetBatch}!`);
    setSelectedIds([]);
  };

  const handleBulkMarkPresent = () => {
    if (selectedIds.length === 0) return;
    const todayLabel = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
    });
    selectedIds.forEach((id) => {
      const stu = state.students.find((s) => s.id === id);
      if (stu) {
        saveItem('students', {
          ...stu,
          todayStatus: 'Present',
          attendance: Math.min(100, stu.attendance + 1),
          attendanceLog: [`${todayLabel}: Present`, ...(stu.attendanceLog || [])],
        });
      }
    });
    showToast(`Marked ${selectedIds.length} selected students Present!`);
    setSelectedIds([]);
  };

  const handleBulkPrintIds = () => {
    const chosen = state.students.filter((s) => selectedIds.includes(s.id));
    if (chosen.length === 0) return;
    triggerPrint({
      kind: 'bulk-id-cards',
      students: chosen,
      batchLabel: `${chosen.length} Selected Students`,
    });
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const maxSuffix = state.students.reduce((max, s) => {
      const n = Number(s.id.split('-').pop() || '100');
      return Number.isFinite(n) && n > max ? n : max;
    }, 100);
    const newId = `GCC-2026-${maxSuffix + 1}`;
    const feeMonths: Record<string, boolean> = {};
    MONTHS.forEach((m) => {
      feeMonths[m] = m === 'Jan';
    });
    const stu: Student = {
      id: newId,
      name: newName.trim(),
      fatherName: newFather.trim(),
      batch: newBatch,
      phone: newPhone.trim(),
      parentPhone: newPhone.trim(),
      password: 'student123',
      feeAmount: Number(newFee) || 800,
      feeMonths,
      attendance: 100,
      todayStatus: 'Present',
      attendanceLog: ['Joined Today: Present'],
      examResults: [],
    };
    saveItem('students', stu);
    setNewName('');
    setNewFather('');
    setNewPhone('');
    showToast(`Admitted ${stu.name} (${stu.id})!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    saveItem('students', editingStudent);
    showToast(`Updated profile for ${editingStudent.name}!`);
    setEditingStudent(null);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Admit Student Form */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <h3 className="font-extrabold text-base text-slate-950 mb-4">Admit New Student</h3>
          <form onSubmit={handleAddStudent} className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Student Name"
              className="px-3 py-2 rounded-xl border border-slate-300"
            />
            <input
              required
              value={newFather}
              onChange={(e) => setNewFather(e.target.value)}
              placeholder="Father Name"
              className="px-3 py-2 rounded-xl border border-slate-300"
            />
            <select
              value={newBatch}
              onChange={(e) => setNewBatch(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
            >
              {BATCH_OPTIONS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
            <input
              required
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="Mobile (10 digits)"
              className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
            />
            <input
              type="number"
              required
              value={newFee}
              onChange={(e) => setNewFee(Number(e.target.value))}
              placeholder="Monthly Fee"
              className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-950 hover:bg-red-600 text-white font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Admit Student</span>
            </button>
          </form>
        </div>

        {/* Directory, Filters & Bulk Actions */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-extrabold text-base text-slate-950">
              Student ERP Directory ({filteredStudents.length} / {state.students.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Roll No, Name, Phone..."
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs w-52"
              />
              <select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
              >
                <option value="all">All Batches</option>
                {BATCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | 'absent' | 'fee-due' | 'low-att')
                }
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
              >
                <option value="all">All Status</option>
                <option value="absent">Absent Today</option>
                <option value="low-att">Attendance &lt; 88%</option>
                <option value="fee-due">Pending Fees</option>
              </select>
            </div>
          </div>

          {/* Excel Import / Export Toolbar */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <input
              ref={importFileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="sr-only"
              onChange={(e) => handleImportExcel(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => importFileRef.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 text-amber-300 font-bold inline-flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Excel / CSV</span>
            </button>
            <button
              type="button"
              onClick={downloadStudentImportTemplate}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Template</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportStudentsExcel(filteredStudents);
                showToast('Exported visible students to Excel (.xlsx)!');
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export Excel</span>
            </button>
          </div>

          {selectedIds.length > 0 && (
            <div className="p-3.5 rounded-xl bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-extrabold text-amber-300 tabular-nums">
                {selectedIds.length} Student(s) Selected
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={promoteTargetBatch}
                  onChange={(e) => setPromoteTargetBatch(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-white text-slate-950 font-semibold"
                >
                  {BATCH_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleBulkPromote}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold inline-flex items-center gap-1"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>Transfer Batch</span>
                </button>
                <button
                  type="button"
                  onClick={handleBulkMarkPresent}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark Present</span>
                </button>
                <button
                  type="button"
                  onClick={handleBulkPrintIds}
                  className="px-3 py-1.5 rounded-lg bg-white text-slate-950 font-bold inline-flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print IDs</span>
                </button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse tabular-nums">
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="p-2.5 border border-slate-200 text-center w-9">
                    <input
                      type="checkbox"
                      aria-label="Select all visible students"
                      checked={
                        filteredStudents.length > 0 &&
                        filteredStudents.every((s) => selectedIds.includes(s.id))
                      }
                      onChange={toggleSelectAllVisible}
                    />
                  </th>
                  <th className="p-2.5 border border-slate-200">Roll No</th>
                  <th className="p-2.5 border border-slate-200">Student &amp; Guardian</th>
                  <th className="p-2.5 border border-slate-200">Batch</th>
                  <th className="p-2.5 border border-slate-200">Attendance</th>
                  <th className="p-2.5 border border-slate-200">Latest Result</th>
                  <th className="p-2.5 border border-slate-200 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => {
                  const lr = getLatestResult(s);
                  const checked = selectedIds.includes(s.id);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="p-2.5 border border-slate-200 text-center">
                        <input
                          type="checkbox"
                          aria-label={`Select ${s.name}`}
                          checked={checked}
                          onChange={() => toggleSelect(s.id)}
                        />
                      </td>
                      <td className="p-2.5 border border-slate-200 font-mono font-bold">
                        {s.id}
                      </td>
                      <td className="p-2.5 border border-slate-200">
                        <div className="font-bold text-slate-950">{s.name}</div>
                        <div className="text-[11px] text-slate-500">
                          S/o {s.fatherName} · {s.phone}
                        </div>
                      </td>
                      <td className="p-2.5 border border-slate-200">{s.batch}</td>
                      <td className="p-2.5 border border-slate-200">
                        <span
                          className={`font-bold ${
                            s.attendance >= 88 ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {s.attendance}%
                        </span>{' '}
                        <span className="text-[11px] text-slate-500">({s.todayStatus})</span>
                      </td>
                      <td className="p-2.5 border border-slate-200 font-semibold">
                        {lr ? `${lr.percentage}% (${lr.grade})` : '—'}
                      </td>
                      <td className="p-2.5 border border-slate-200 text-center space-x-1 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDossierStudent(s)}
                          className="px-2 py-1 rounded bg-indigo-950 text-amber-400 font-bold"
                        >
                          Dossier
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingStudent({ ...s })}
                          className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerPrint({ kind: 'id-card', student: s })}
                          className="px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold inline-flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" />
                          <span>ID</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteItem('students', s.id);
                            showToast(`Removed ${s.name}`, 'info');
                          }}
                          className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-red-600 font-bold inline-flex items-center"
                          aria-label={`Delete ${s.name}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-500">
                      No students match the selected search or filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="no-print fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative space-y-4">
            <button
              type="button"
              onClick={() => setEditingStudent(null)}
              aria-label="Close edit student modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-extrabold text-slate-950">
              Edit Student ({editingStudent.id})
            </h3>
            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    required
                    value={editingStudent.name}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Father Name</label>
                  <input
                    required
                    value={editingStudent.fatherName}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, fatherName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mother Name</label>
                  <input
                    value={editingStudent.motherName || ''}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, motherName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Admission No</label>
                  <input
                    value={editingStudent.admissionNo || ''}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, admissionNo: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Section</label>
                  <input
                    value={editingStudent.section || 'A'}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, section: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batch / Class</label>
                  <select
                    value={editingStudent.batch}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, batch: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {BATCH_OPTIONS.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Monthly Fee (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingStudent.feeAmount}
                    onChange={(e) =>
                      setEditingStudent({
                        ...editingStudent,
                        feeAmount: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Student Phone</label>
                  <input
                    required
                    value={editingStudent.phone}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, phone: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Parent Phone</label>
                  <input
                    required
                    value={editingStudent.parentPhone}
                    onChange={(e) =>
                      setEditingStudent({
                        ...editingStudent,
                        parentPhone: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Portal Password</label>
                <input
                  required
                  value={editingStudent.password}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, password: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-950 hover:bg-red-600 text-white font-extrabold transition-colors"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      <StudentDossierModal
        student={dossierStudent}
        onClose={() => setDossierStudent(null)}
      />
    </>
  );
}

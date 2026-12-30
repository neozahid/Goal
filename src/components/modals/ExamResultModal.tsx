import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { buildExamResult } from '../../data/seedData';
import type { SubjectMark } from '../../types/portal';

interface ExamResultModalProps {
  open: boolean;
  defaultStudentId: string;
  editIndex: number;
  onClose: () => void;
}

export function ExamResultModal({
  open,
  defaultStudentId,
  editIndex,
  onClose,
}: ExamResultModalProps) {
  const { state, saveItem, showToast } = usePortal();

  const [studentId, setStudentId] = useState('');
  const [examName, setExamName] = useState('Monthly Mega Test (Dec 2026)');
  const [examDate, setExamDate] = useState('16 Dec 2026');
  const [examType, setExamType] = useState('Offline OMR + Subjective');
  const [subjects, setSubjects] = useState<SubjectMark[]>([
    { subject: 'Mathematics', maxMarks: 100, obtained: 85 },
    { subject: 'Science', maxMarks: 100, obtained: 88 },
  ]);

  useEffect(() => {
    if (!open) return;
    const chosenId = defaultStudentId || state.students[0]?.id || '';
    setStudentId(chosenId);

    const stu = state.students.find((s) => s.id === chosenId);
    if (stu && editIndex >= 0 && stu.examResults[editIndex]) {
      const existing = stu.examResults[editIndex];
      setExamName(existing.examName);
      setExamDate(existing.examDate);
      setExamType(existing.examType);
      setSubjects(existing.subjects.map((sub) => ({ ...sub })));
    } else {
      setExamName('Monthly Mega Test (Dec 2026)');
      setExamDate(
        new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      );
      setExamType('Offline OMR + Subjective');
      setSubjects([
        { subject: 'Mathematics', maxMarks: 100, obtained: 85 },
        { subject: 'Science', maxMarks: 100, obtained: 88 },
      ]);
    }
  }, [open, defaultStudentId, editIndex, state.students]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = state.students.find((s) => s.id === studentId);
    if (!stu) {
      showToast('Select a valid student first.', 'error');
      return;
    }

    const cleanSubjects = subjects.filter((s) => s.subject.trim() && s.maxMarks > 0);
    if (cleanSubjects.length === 0) {
      showToast('Add at least one subject with marks.', 'error');
      return;
    }

    const nextResult = buildExamResult(
      examName.trim(),
      examDate.trim(),
      examType.trim(),
      cleanSubjects,
    );

    const nextResults = [...(stu.examResults || [])];
    if (editIndex >= 0 && editIndex < nextResults.length) {
      nextResults[editIndex] = nextResult;
    } else {
      nextResults.unshift(nextResult);
    }

    saveItem('students', { ...stu, examResults: nextResults });
    showToast(`Saved ${nextResult.examName} (${nextResult.percentage}%) for ${stu.name}!`);
    onClose();
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative space-y-4 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close marks modal"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-lg font-extrabold text-slate-950">
          {editIndex >= 0 ? 'Edit Exam Result' : 'Enter Subject-Wise Exam Marks'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Student
              </label>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                disabled={editIndex >= 0}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Exam Type
              </label>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option>Offline OMR + Subjective</option>
                <option>Weekly Class Test</option>
                <option>Chapter Test</option>
                <option>Monthly Mega Test</option>
                <option>Pre-Board Mock Test</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Exam Name
              </label>
              <input
                required
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Exam Date
              </label>
              <input
                required
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Subjects &amp; Marks</span>
              <button
                type="button"
                onClick={() =>
                  setSubjects((prev) => [
                    ...prev,
                    { subject: '', maxMarks: 100, obtained: 0 },
                  ])
                }
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Subject</span>
              </button>
            </div>

            {subjects.map((sub, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  required
                  placeholder="Subject"
                  value={sub.subject}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, subject: e.target.value } : item,
                      ),
                    )
                  }
                  className="col-span-5 px-2.5 py-2 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="Max"
                  value={sub.maxMarks}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, maxMarks: Number(e.target.value) } : item,
                      ),
                    )
                  }
                  className="col-span-3 px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
                <input
                  type="number"
                  required
                  min={0}
                  max={sub.maxMarks}
                  placeholder="Obtained"
                  value={sub.obtained}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, obtained: Number(e.target.value) } : item,
                      ),
                    )
                  }
                  className="col-span-3 px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSubjects((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="col-span-1 p-2 text-red-600 hover:bg-red-50 rounded-lg flex items-center justify-center"
                  aria-label="Remove subject"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-indigo-950 hover:bg-red-600 text-white text-xs font-extrabold transition-colors"
          >
            Save Result to Student Record
          </button>
        </form>
      </div>
    </div>
  );
}

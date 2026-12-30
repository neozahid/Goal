import React, { useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { FACULTY_IMAGES, MONTHS } from '../../data/seedData';
import type { PyqItem, Student, VideoLecture } from '../../types/portal';
import { AdminAcademicsTab } from './admin/AdminAcademicsTab';
import { AdminAdmissionsTab } from './admin/AdminAdmissionsTab';
import { AdminAttendanceTab } from './admin/AdminAttendanceTab';
import { AdminAuditTab } from './admin/AdminAuditTab';
import { AdminCbtManagerTab } from './admin/AdminCbtManagerTab';
import { AdminCertificatesTab } from './admin/AdminCertificatesTab';
import { AdminCoursesAndTimetableTab } from './admin/AdminCoursesAndTimetableTab';
import { AdminFacultyTab } from './admin/AdminFacultyTab';
import { AdminFeesAndExpensesTab } from './admin/AdminFeesAndExpensesTab';
import { AdminNoticesTab } from './admin/AdminNoticesTab';
import { AdminOverviewTab } from './admin/AdminOverviewTab';
import { AdminReportCardMakerTab } from './admin/AdminReportCardMakerTab';
import { AdminResultsTab } from './admin/AdminResultsTab';
import { AdminSettingsTab } from './admin/AdminSettingsTab';
import { AdminStudentsTab } from './admin/AdminStudentsTab';
import { AdminSyllabusTab } from './admin/AdminSyllabusTab';

export function AdminPortal() {
  const { state, activeDashTab, setActiveDashTab, saveItem, deleteItem, showToast } =
    usePortal();

  const [pyqTitle, setPyqTitle] = useState('');
  const [pyqClass, setPyqClass] = useState('10th');
  const [pyqType, setPyqType] = useState('JAC Model Sets');
  const [pyqContent, setPyqContent] = useState('');

  const [vidTitle, setVidTitle] = useState('');
  const [vidYt, setVidYt] = useState('');
  const [vidClass, setVidClass] = useState('10th');
  const [vidSubject, setVidSubject] = useState('Mathematics');

  const [doubtReplies, setDoubtReplies] = useState<Record<string, string>>({});

  if (activeDashTab === 'overview') {
    return <AdminOverviewTab onNavigateTab={setActiveDashTab} />;
  }

  if (activeDashTab === 'students') {
    return <AdminStudentsTab />;
  }

  if (activeDashTab === 'attendance') {
    return <AdminAttendanceTab />;
  }

  if (activeDashTab === 'fees') {
    return <AdminFeesAndExpensesTab />;
  }

  if (activeDashTab === 'results') {
    return <AdminResultsTab />;
  }

  if (activeDashTab === 'cbt') {
    return <AdminCbtManagerTab />;
  }

  if (activeDashTab === 'courses') {
    return <AdminCoursesAndTimetableTab />;
  }

  if (activeDashTab === 'syllabus') {
    return <AdminSyllabusTab />;
  }

  if (activeDashTab === 'faculty') {
    return <AdminFacultyTab />;
  }

  if (activeDashTab === 'notices') {
    return <AdminNoticesTab />;
  }

  if (activeDashTab === 'certificates') {
    return <AdminCertificatesTab />;
  }

  if (activeDashTab === 'report-cards') {
    return <AdminReportCardMakerTab />;
  }

  if (activeDashTab === 'admissions') {
    return <AdminAdmissionsTab />;
  }

  if (activeDashTab === 'academics') {
    return <AdminAcademicsTab />;
  }

  if (activeDashTab === 'audit') {
    return <AdminAuditTab />;
  }

  if (activeDashTab === 'settings') {
    return <AdminSettingsTab />;
  }

  if (activeDashTab === 'content') {
    const handleAddPyq = (e: React.FormEvent) => {
      e.preventDefault();
      const item: PyqItem = {
        id: `p${Date.now()}`,
        title: pyqTitle.trim(),
        classLevel: pyqClass,
        type: pyqType,
        content: pyqContent.trim(),
        by: 'Md Jamshed Sir',
      };
      saveItem('pyqs', item);
      setPyqTitle('');
      setPyqContent('');
      showToast('PYQ / Note published!');
    };

    const handleAddVideo = (e: React.FormEvent) => {
      e.preventDefault();
      const item: VideoLecture = {
        id: `v${Date.now()}`,
        title: vidTitle.trim(),
        ytId: vidYt.trim(),
        classLevel: vidClass.trim(),
        subject: vidSubject.trim(),
        faculty: 'Md Jamshed Sir',
        thumb: FACULTY_IMAGES.jamshed,
      };
      saveItem('videos', item);
      setVidTitle('');
      setVidYt('');
      showToast('Video lecture added!');
    };

    return (
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h3 className="font-extrabold text-base text-slate-950">PYQ &amp; Notes Manager</h3>
          <form onSubmit={handleAddPyq} className="space-y-3 text-xs">
            <input
              required
              value={pyqTitle}
              onChange={(e) => setPyqTitle(e.target.value)}
              placeholder="Title"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={pyqClass}
                onChange={(e) => setPyqClass(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                <option>6th–7th</option>
                <option>8th</option>
                <option>9th</option>
                <option>10th</option>
                <option>11th</option>
                <option>12th</option>
              </select>
              <select
                value={pyqType}
                onChange={(e) => setPyqType(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                <option>JAC Model Sets</option>
                <option>PYQ Papers</option>
                <option>Formula Sheets</option>
                <option>Chapter Notes</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              value={pyqContent}
              onChange={(e) => setPyqContent(e.target.value)}
              placeholder="Content / Questions..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-950 text-amber-400 font-bold"
            >
              Publish PYQ
            </button>
          </form>

          <div className="space-y-2 pt-2 border-t border-slate-200 max-h-60 overflow-y-auto">
            {state.pyqs.map((p) => (
              <div
                key={p.id}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-bold truncate">{p.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {p.classLevel} · {p.type}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteItem('pyqs', p.id)}
                  className="text-red-600 p-1"
                  aria-label="Delete PYQ"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h3 className="font-extrabold text-base text-slate-950">Video Classroom Manager</h3>
          <form onSubmit={handleAddVideo} className="space-y-3 text-xs">
            <input
              required
              value={vidTitle}
              onChange={(e) => setVidTitle(e.target.value)}
              placeholder="Lecture Title"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
            <input
              required
              value={vidYt}
              onChange={(e) => setVidYt(e.target.value)}
              placeholder="YouTube Video ID (e.g. M7lc1UVf-VE)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={vidClass}
                onChange={(e) => setVidClass(e.target.value)}
                placeholder="Class"
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <input
                required
                value={vidSubject}
                onChange={(e) => setVidSubject(e.target.value)}
                placeholder="Subject"
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-red-600 text-white font-bold"
            >
              Add Lecture
            </button>
          </form>

          <div className="space-y-2 pt-2 border-t border-slate-200 max-h-60 overflow-y-auto">
            {state.videos.map((v) => (
              <div
                key={v.id}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-bold truncate">{v.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {v.classLevel} · {v.subject}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteItem('videos', v.id)}
                  className="text-red-600 p-1"
                  aria-label="Delete video"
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

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-extrabold text-base text-slate-950">
          Admission Enquiries ({state.enquiries.length})
        </h3>
        <div className="space-y-3">
          {state.enquiries.map((eq) => {
            const resolveBatch = (target: string) => {
              const t = target.toLowerCase();
              if (t.includes('6') || t.includes('7')) return 'Class 6th–7th Tuition';
              if (t.includes('8')) return 'Class 8th Foundation';
              if (t.includes('9')) return 'Class 9th Foundation';
              if (t.includes('10')) return 'Class 10th JAC/CBSE';
              if (t.includes('11')) return 'Class 11th Science (PCB)';
              if (t.includes('pcb')) return 'Class 12th Science (PCB)';
              if (t.includes('12')) return 'Class 12th Science (PCM)';
              return target || 'Class 10th JAC/CBSE';
            };

            const handleConvertAdmission = () => {
              const maxSuffix = state.students.reduce((max, s) => {
                const n = Number(s.id.split('-').pop() || '100');
                return Number.isFinite(n) && n > max ? n : max;
              }, 100);
              const newId = `GCC-2026-${maxSuffix + 1}`;
              const resolvedBatch = resolveBatch(eq.targetClass);
              const feeByBatch = resolvedBatch.includes('12th')
                ? 1200
                : resolvedBatch.includes('11th')
                  ? 1100
                  : resolvedBatch.includes('6th')
                    ? 600
                    : 800;
              const feeMonths: Record<string, boolean> = {};
              MONTHS.forEach((m) => {
                feeMonths[m] = m === 'Jan';
              });
              const newStudent: Student = {
                id: newId,
                name: eq.name.trim(),
                fatherName: 'Guardian (Update Profile)',
                batch: resolvedBatch,
                phone: eq.phone.trim(),
                parentPhone: eq.phone.trim(),
                password: 'student123',
                feeAmount: feeByBatch,
                feeMonths,
                attendance: 100,
                todayStatus: 'Present',
                attendanceLog: ['Joined via Enquiry: Present'],
                examResults: [],
              };
              saveItem('students', newStudent);
              saveItem('enquiries', { ...eq, status: 'Admitted' });
              showToast(`Admitted ${newStudent.name} as ${newId} (${resolvedBatch})!`);
            };

            return (
              <div
                key={eq.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2"
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="font-extrabold text-slate-950">{eq.name}</div>
                    <div className="font-mono text-slate-600">
                      {eq.phone} · {eq.targetClass}
                    </div>
                  </div>
                  <select
                    value={eq.status}
                    onChange={(e) =>
                      saveItem('enquiries', {
                        ...eq,
                        status: e.target.value as 'New' | 'Contacted' | 'Admitted',
                      })
                    }
                    className="px-2 py-1 rounded-lg border border-slate-300 bg-white font-bold"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Admitted">Admitted</option>
                  </select>
                </div>
                <div className="text-slate-600">{eq.message}</div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="text-[11px] text-slate-400">{eq.date}</div>
                  {eq.status !== 'Admitted' && (
                    <button
                      type="button"
                      onClick={handleConvertAdmission}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Convert to Admission</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-extrabold text-base text-slate-950">
          Student Doubts ({state.doubts.length})
        </h3>
        <div className="space-y-3">
          {state.doubts.map((d) => (
            <div
              key={d.id}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2"
            >
              <div className="font-bold text-slate-950">
                {d.studentName} · {d.subject} (To: {d.teacher})
              </div>
              <div className="text-slate-700">{d.question}</div>
              {d.reply ? (
                <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-900">
                  <strong>Reply:</strong> {d.reply}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = (doubtReplies[d.id] || '').trim();
                    if (!text) return;
                    saveItem('doubts', { ...d, reply: text });
                    setDoubtReplies((prev) => ({ ...prev, [d.id]: '' }));
                    showToast('Doubt reply sent!');
                  }}
                  className="flex gap-2"
                >
                  <input
                    required
                    value={doubtReplies[d.id] || ''}
                    onChange={(e) =>
                      setDoubtReplies((prev) => ({ ...prev, [d.id]: e.target.value }))
                    }
                    placeholder="Write reply..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-indigo-950 text-amber-400 font-bold"
                  >
                    Reply
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

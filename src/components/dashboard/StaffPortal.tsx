import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, FileSpreadsheet, QrCode, StopCircle } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { FACULTY_IMAGES } from '../../data/seedData';
import type { PyqItem, Student, VideoLecture } from '../../types/portal';
import { exportAllResultsCSV, getLatestResult } from '../../utils/portalHelpers';
import { ExamResultModal } from '../modals/ExamResultModal';
import { StudentDossierModal } from '../modals/StudentDossierModal';

interface DetectedBarcode {
  rawValue?: string;
}

interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<DetectedBarcode[]>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
}

export function StaffPortal() {
  const { state, currentUser, activeDashTab, saveItem, showToast } = usePortal();

  const [manualQr, setManualQr] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  // PYQ upload state
  const [pyqTitle, setPyqTitle] = useState('');
  const [pyqClass, setPyqClass] = useState('10th');
  const [pyqType, setPyqType] = useState('PYQ Papers');
  const [pyqContent, setPyqContent] = useState('');

  // Video upload state
  const [vidTitle, setVidTitle] = useState('');
  const [vidYt, setVidYt] = useState('');
  const [vidClass, setVidClass] = useState('');
  const [vidSubject, setVidSubject] = useState('');

  // Doubt replies
  const [replies, setReplies] = useState<Record<string, string>>({});

  // Modals
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [examStudentId, setExamStudentId] = useState('');
  const [dossierStudent, setDossierStudent] = useState<Student | null>(null);

  const stopCamera = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [activeDashTab, stopCamera]);

  const setStudentAttendance = useCallback(
    (id: string, status: 'Present' | 'Absent') => {
      const stu = state.students.find((s) => s.id === id);
      if (!stu) return;
      const nextAtt =
        status === 'Present'
          ? Math.min(100, stu.attendance + 1)
          : Math.max(50, stu.attendance - 2);
      const entry = `${new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
      })}: ${status}`;
      saveItem('students', {
        ...stu,
        todayStatus: status,
        attendance: nextAtt,
        attendanceLog: [entry, ...(stu.attendanceLog || [])],
      });
      showToast(`${stu.name} marked ${status}!`);
    },
    [saveItem, showToast, state.students],
  );

  const markByQR = useCallback(
    (roll: string) => {
      const clean = roll.trim().toLowerCase();
      if (!clean) return false;
      const stu = state.students.find((s) => s.id.toLowerCase() === clean);
      if (!stu) {
        showToast(`QR ID "${roll}" not found!`, 'error');
        return false;
      }
      setStudentAttendance(stu.id, 'Present');
      setManualQr('');
      return true;
    },
    [setStudentAttendance, showToast, state.students],
  );

  const startCameraScan = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      window.setTimeout(() => {
        if (!videoRef.current) return;
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});

        const Ctor = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor })
          .BarcodeDetector;

        if (!Ctor) {
          showToast(
            'Camera started. Auto QR decode works in Chrome/Android; use Manual/Quick-Tap if needed.',
            'info',
          );
          return;
        }

        const detector = new Ctor({ formats: ['qr_code'] });
        scanTimerRef.current = window.setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) return;
          try {
            const codes = await detector.detect(videoRef.current);
            const raw = codes[0]?.rawValue?.trim();
            if (raw) {
              const ok = markByQR(raw);
              if (ok) stopCamera();
            }
          } catch {
            // Ignore frame decode error
          }
        }, 450);

        showToast('Live QR Scanner active! Hold Student ID QR in front of camera.', 'info');
      }, 80);
    } catch {
      showToast('Camera permission denied or unavailable. Use Manual / Quick QR below.', 'info');
    }
  };

  if (activeDashTab === 'attendance') {
    return (
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h3 className="font-extrabold text-base text-slate-950 flex items-center gap-2">
            <QrCode className="w-4 h-4 text-red-600" />
            <span>QR Code Attendance</span>
          </h3>

          {cameraActive ? (
            <video
              ref={videoRef}
              muted
              playsInline
              className="w-full rounded-xl bg-slate-950 aspect-video object-cover"
            />
          ) : (
            <div className="w-full rounded-xl bg-slate-100 border border-slate-200 aspect-video flex flex-col items-center justify-center text-xs text-slate-500 p-4 text-center">
              <QrCode className="w-8 h-8 text-slate-400 mb-2" />
              <span>Start live camera scan or tap a student Roll No below to mark Present.</span>
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={startCameraScan}
              className="flex-1 py-2.5 rounded-xl bg-slate-950 text-amber-400 text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Start Camera Scan</span>
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="px-4 py-2.5 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1"
            >
              <StopCircle className="w-3.5 h-3.5" />
              <span>Stop</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2.5">
            <div className="text-xs font-bold text-slate-600">Manual / Quick QR Scan:</div>
            <div className="flex gap-2">
              <input
                value={manualQr}
                onChange={(e) => setManualQr(e.target.value)}
                placeholder="Enter Roll No (e.g., GCC-2026-101)"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <button
                type="button"
                onClick={() => markByQR(manualQr)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Mark Present
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {state.students.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => markByQR(s.id)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 text-[11px] font-mono font-bold transition-colors"
                >
                  {s.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
          <h3 className="font-extrabold text-base text-slate-950">Batch Attendance Roster</h3>
          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {state.students.map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-sm text-slate-950">
                    {s.name}{' '}
                    <span className="text-xs font-mono text-slate-400">({s.id})</span>
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    Attendance: <strong>{s.attendance}%</strong> · Today:{' '}
                    <strong>{s.todayStatus}</strong>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStudentAttendance(s.id, 'Present')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      s.todayStatus === 'Present'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-slate-300'
                    }`}
                  >
                    Present
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentAttendance(s.id, 'Absent')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      s.todayStatus === 'Absent'
                        ? 'bg-red-600 text-white'
                        : 'bg-white border border-slate-300'
                    }`}
                  >
                    Absent
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeDashTab === 'marks') {
    return (
      <>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div>
              <h3 className="font-extrabold text-lg text-slate-950">
                Student Directory &amp; Subject-Wise Exam Marks
              </h3>
              <p className="text-xs text-slate-500">
                Enter multi-subject marks, inspect student profiles, or export batch marks CSV.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setExamStudentId('');
                  setExamModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-slate-950 text-amber-400 text-xs font-extrabold"
              >
                + Enter Subject-Wise Marks
              </button>
              <button
                type="button"
                onClick={() => {
                  exportAllResultsCSV(state.students, 'all');
                  showToast('Exported Exam Results (CSV/Excel)!');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Export Marks CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse tabular-nums">
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="p-2.5 border border-slate-200">Roll No</th>
                  <th className="p-2.5 border border-slate-200">Student</th>
                  <th className="p-2.5 border border-slate-200">Batch</th>
                  <th className="p-2.5 border border-slate-200">Latest Exam</th>
                  <th className="p-2.5 border border-slate-200 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {state.students.map((s) => {
                  const lr = getLatestResult(s);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="p-2.5 border border-slate-200 font-mono font-bold">
                        {s.id}
                      </td>
                      <td className="p-2.5 border border-slate-200 font-bold text-slate-950">
                        {s.name}
                      </td>
                      <td className="p-2.5 border border-slate-200">{s.batch}</td>
                      <td className="p-2.5 border border-slate-200">
                        {lr ? (
                          <>
                            {lr.examName}:{' '}
                            <strong className="text-red-600">
                              {lr.percentage}% ({lr.grade})
                            </strong>
                          </>
                        ) : (
                          'No Result'
                        )}
                      </td>
                      <td className="p-2.5 border border-slate-200 text-center space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setExamStudentId(s.id);
                            setExamModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded bg-indigo-950 text-amber-400 font-bold"
                        >
                          Add Marks
                        </button>
                        <button
                          type="button"
                          onClick={() => setDossierStudent(s)}
                          className="px-2.5 py-1 rounded bg-slate-200 text-slate-950 font-bold"
                        >
                          Profile
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <ExamResultModal
          open={examModalOpen}
          defaultStudentId={examStudentId}
          editIndex={-1}
          onClose={() => setExamModalOpen(false)}
        />
        <StudentDossierModal
          student={dossierStudent}
          onClose={() => setDossierStudent(null)}
        />
      </>
    );
  }

  if (activeDashTab === 'upload') {
    const handleUploadPyq = (e: React.FormEvent) => {
      e.preventDefault();
      const item: PyqItem = {
        id: `p${Date.now()}`,
        title: pyqTitle.trim(),
        classLevel: pyqClass,
        type: pyqType,
        content: pyqContent.trim(),
        by: currentUser?.name || 'Faculty',
      };
      saveItem('pyqs', item);
      setPyqTitle('');
      setPyqContent('');
      showToast('PYQ / Note published to Student Portal!');
    };

    const handleUploadVideo = (e: React.FormEvent) => {
      e.preventDefault();
      const item: VideoLecture = {
        id: `v${Date.now()}`,
        title: vidTitle.trim(),
        ytId: vidYt.trim(),
        classLevel: vidClass.trim(),
        subject: vidSubject.trim(),
        faculty: currentUser?.name || 'Faculty',
        thumb: currentUser?.banner || FACULTY_IMAGES.jamshed,
      };
      saveItem('videos', item);
      setVidTitle('');
      setVidYt('');
      setVidClass('');
      setVidSubject('');
      showToast('YouTube lecture added to Student Classroom!');
    };

    return (
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <h3 className="font-extrabold text-base text-slate-950 mb-3">
            Upload PYQ / Study Note
          </h3>
          <form onSubmit={handleUploadPyq} className="space-y-3">
            <input
              required
              value={pyqTitle}
              onChange={(e) => setPyqTitle(e.target.value)}
              placeholder="Title"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={pyqClass}
                onChange={(e) => setPyqClass(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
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
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option>PYQ Papers</option>
                <option>JAC Model Sets</option>
                <option>Formula Sheets</option>
                <option>Chapter Notes</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={pyqContent}
              onChange={(e) => setPyqContent(e.target.value)}
              placeholder="Questions / Formulas / Notes..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-950 text-amber-400 font-bold text-xs"
            >
              Publish to PYQ Bank
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <h3 className="font-extrabold text-base text-slate-950 mb-3">Add YouTube Lecture</h3>
          <form onSubmit={handleUploadVideo} className="space-y-3">
            <input
              required
              value={vidTitle}
              onChange={(e) => setVidTitle(e.target.value)}
              placeholder="Lecture Title"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <input
              required
              value={vidYt}
              onChange={(e) => setVidYt(e.target.value)}
              placeholder="YouTube Video ID (e.g., M7lc1UVf-VE)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={vidClass}
                onChange={(e) => setVidClass(e.target.value)}
                placeholder="Class (e.g., 10th)"
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <input
                required
                value={vidSubject}
                onChange={(e) => setVidSubject(e.target.value)}
                placeholder="Subject"
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs"
            >
              Publish Video Lecture
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
      <h3 className="font-extrabold text-lg text-slate-950">Student Doubts</h3>
      <div className="space-y-3">
        {state.doubts.map((d) => (
          <div
            key={d.id}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2"
          >
            <div className="font-bold text-slate-950">
              {d.studentName} · {d.subject} (To: {d.teacher})
            </div>
            <div className="text-slate-700">&quot;{d.question}&quot;</div>
            {d.reply ? (
              <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-900">
                <strong>Reply:</strong> {d.reply}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = (replies[d.id] || '').trim();
                  if (!text) return;
                  saveItem('doubts', { ...d, reply: text });
                  setReplies((prev) => ({ ...prev, [d.id]: '' }));
                  showToast('Reply sent to student!');
                }}
                className="flex gap-2"
              >
                <input
                  required
                  value={replies[d.id] || ''}
                  onChange={(e) =>
                    setReplies((prev) => ({ ...prev, [d.id]: e.target.value }))
                  }
                  placeholder="Type answer..."
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-950 text-amber-400 font-bold"
                >
                  Reply
                </button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

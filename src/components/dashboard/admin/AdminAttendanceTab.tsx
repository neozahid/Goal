import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCheck,
  FileSpreadsheet,
  Fingerprint,
  MessageCircle,
  RefreshCw,
  Save,
} from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import type { AttendanceEntry, AttendanceRegister, Student } from '../../../types/portal';
import { exportAttendanceExcel } from '../../../utils/excelHelpers';

interface BiometricPunch {
  id: string;
  rollNo: string;
  timestamp: string;
  deviceId: string;
  status: 'Present' | 'Late';
}

export function AdminAttendanceTab() {
  const { state, saveItem, showToast } = usePortal();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [batchFilter, setBatchFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');

  const [draftStatuses, setDraftStatuses] = useState<
    Record<string, 'Present' | 'Absent' | 'Late'>
  >({});

  // Biometric bridge state
  const [punches, setPunches] = useState<BiometricPunch[]>([]);
  const [loadingPunches, setLoadingPunches] = useState(false);
  const [testRollNo, setTestRollNo] = useState(state.students[0]?.id || 'GCC-2026-101');
  const [testStatus, setTestStatus] = useState<'Present' | 'Late'>('Present');

  const batches = useMemo(
    () => Array.from(new Set(state.students.map((s) => s.batch))),
    [state.students],
  );

  const visibleStudents = useMemo(
    () =>
      state.students.filter((s) => {
        if (batchFilter !== 'all' && s.batch !== batchFilter) return false;
        if (sectionFilter !== 'all' && (s.section || 'A') !== sectionFilter) return false;
        return true;
      }),
    [batchFilter, sectionFilter, state.students],
  );

  // Sync draft statuses when switching date/batch/section
  useEffect(() => {
    const existingReg = state.attendanceRegisters.find(
      (r) =>
        r.date === date &&
        r.className === (batchFilter === 'all' ? 'All Batches' : batchFilter) &&
        r.section === (sectionFilter === 'all' ? 'All' : sectionFilter),
    );
    const nextMap: Record<string, 'Present' | 'Absent' | 'Late'> = {};
    visibleStudents.forEach((s) => {
      const entry = existingReg?.entries.find((e) => e.studentId === s.id);
      nextMap[s.id] = entry?.status || s.todayStatus || 'Present';
    });
    setDraftStatuses(nextMap);
  }, [batchFilter, date, sectionFilter, state.attendanceRegisters, visibleStudents]);

  const fetchPunches = async () => {
    try {
      setLoadingPunches(true);
      const res = await fetch('/api/biometric/punches');
      if (res.ok) {
        const data = (await res.json()) as { punches?: BiometricPunch[] };
        setPunches(Array.isArray(data.punches) ? data.punches : []);
      }
    } catch {
      // Ignore network hiccup
    } finally {
      setLoadingPunches(false);
    }
  };

  useEffect(() => {
    fetchPunches();
  }, []);

  const setStudentStatus = (stu: Student, status: 'Present' | 'Absent' | 'Late') => {
    setDraftStatuses((prev) => ({ ...prev, [stu.id]: status }));
    const nextAtt =
      status === 'Present'
        ? Math.min(100, stu.attendance + 1)
        : status === 'Late'
          ? stu.attendance
          : Math.max(50, stu.attendance - 2);
    const label = `${new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
    })}: ${status}`;
    saveItem('students', {
      ...stu,
      todayStatus: status,
      attendance: nextAtt,
      attendanceLog: [label, ...(stu.attendanceLog || []).slice(0, 29)],
    });
  };

  const markAllVisiblePresent = () => {
    const nextMap = { ...draftStatuses };
    visibleStudents.forEach((stu) => {
      nextMap[stu.id] = 'Present';
      if (stu.todayStatus !== 'Present') {
        saveItem('students', {
          ...stu,
          todayStatus: 'Present',
          attendance: Math.min(100, stu.attendance + 1),
          attendanceLog: [`${date}: Present`, ...(stu.attendanceLog || []).slice(0, 29)],
        });
      }
    });
    setDraftStatuses(nextMap);
    showToast(`Marked all ${visibleStudents.length} students Present!`);
  };

  const handleSaveRegisterSheet = () => {
    const className = batchFilter === 'all' ? 'All Batches' : batchFilter;
    const section = sectionFilter === 'all' ? 'All' : sectionFilter;
    const entries: AttendanceEntry[] = visibleStudents.map((s) => ({
      studentId: s.id,
      studentName: s.name,
      rollNo: s.id,
      status: draftStatuses[s.id] || s.todayStatus || 'Present',
      source: 'Manual',
    }));
    const presentCount = entries.filter((e) => e.status === 'Present').length;
    const absentCount = entries.filter((e) => e.status === 'Absent').length;
    const lateCount = entries.filter((e) => e.status === 'Late').length;

    const reg: AttendanceRegister = {
      id: `reg-${date}-${className.replace(/\s+/g, '-')}-${section}`,
      date,
      className,
      section,
      presentCount,
      absentCount,
      lateCount,
      totalCount: entries.length,
      entries,
      updatedAt: new Date().toISOString(),
    };
    saveItem('attendanceRegisters', reg);
    showToast(
      `Saved register for ${date} (${presentCount} P · ${lateCount} L · ${absentCount} A)!`,
    );
  };

  const handleSimulateBiometricPunch = async () => {
    try {
      const res = await fetch('/api/biometric/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          punches: [
            {
              rollNo: testRollNo,
              status: testStatus,
              deviceId: 'ZK-GCC-GATE-01',
              timestamp: new Date().toISOString(),
            },
          ],
        }),
      });
      const data = (await res.json()) as { punches?: BiometricPunch[]; error?: string };
      if (!res.ok) {
        showToast(data.error || 'Biometric sync failed (check BIOMETRIC_SYNC_SECRET).', 'error');
        return;
      }
      setPunches(data.punches || []);
      const stu = state.students.find((s) => s.id.toUpperCase() === testRollNo.toUpperCase());
      if (stu) {
        setStudentStatus(stu, testStatus);
      }
      showToast(`Synced biometric punch for ${testRollNo} (${testStatus})!`);
    } catch {
      showToast('Network error calling /api/biometric/sync.', 'error');
    }
  };

  const handleApplyAllBiometricPunches = () => {
    let applied = 0;
    punches.forEach((p) => {
      const stu = state.students.find((s) => s.id.toUpperCase() === p.rollNo.toUpperCase());
      if (stu) {
        setDraftStatuses((prev) => ({ ...prev, [stu.id]: p.status }));
        saveItem('students', { ...stu, todayStatus: p.status });
        applied += 1;
      }
    });
    showToast(`Applied ${applied} biometric punch record(s) to today's attendance!`);
  };

  const buildAbsenceWhatsApp = (stu: Student) => {
    const digits = (stu.parentPhone || stu.phone || '').replace(/\D/g, '');
    const phone = digits.length === 10 ? `91${digits}` : digits;
    const msg = `Namaste ${stu.fatherName}, Goal Coaching Centre (GCC Panki) Attendance Alert: ${stu.name} (${stu.id}, ${stu.batch}) is marked ABSENT on ${date}. Overall attendance: ${stu.attendance}%.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  };

  const counts = visibleStudents.reduce(
    (acc, s) => {
      const st = draftStatuses[s.id] || s.todayStatus || 'Present';
      if (st === 'Present') acc.p += 1;
      else if (st === 'Late') acc.l += 1;
      else acc.a += 1;
      return acc;
    },
    { p: 0, l: 0, a: 0 },
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-lg text-slate-950">
              Daily Attendance Register (Present / Absent / Late)
            </h3>
            <p className="text-xs text-slate-500 tabular-nums">
              Date: <strong className="font-mono">{date}</strong> ·{' '}
              <span className="text-emerald-700 font-bold">{counts.p} Present</span> ·{' '}
              <span className="text-amber-700 font-bold">{counts.l} Late</span> ·{' '}
              <span className="text-red-600 font-bold">{counts.a} Absent</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono font-semibold"
            />
            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
            >
              <option value="all">All Batches</option>
              {batches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
            >
              <option value="all">All Sec</option>
              <option value="A">Sec A</option>
              <option value="B">Sec B</option>
              <option value="Morning">Morning</option>
              <option value="Evening">Evening</option>
            </select>
            <button
              type="button"
              onClick={markAllVisiblePresent}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>All Present</span>
            </button>
            <button
              type="button"
              onClick={handleSaveRegisterSheet}
              className="px-3.5 py-2 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-amber-300 font-bold inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Sheet</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportAttendanceExcel(state.attendanceRegisters);
                showToast('Exported Attendance Register Excel (.xlsx)!');
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Excel</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse tabular-nums">
            <thead>
              <tr className="bg-slate-100 text-slate-600">
                <th className="p-2.5 border border-slate-200">Roll No</th>
                <th className="p-2.5 border border-slate-200">Student</th>
                <th className="p-2.5 border border-slate-200">Batch (Sec)</th>
                <th className="p-2.5 border border-slate-200 text-right">Overall %</th>
                <th className="p-2.5 border border-slate-200 text-center">Mark Status</th>
                <th className="p-2.5 border border-slate-200 text-center">Parent Alert</th>
              </tr>
            </thead>
            <tbody>
              {visibleStudents.map((s) => {
                const status = draftStatuses[s.id] || s.todayStatus || 'Present';
                return (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="p-2.5 border border-slate-200 font-mono font-bold">{s.id}</td>
                    <td className="p-2.5 border border-slate-200 font-bold text-slate-950">
                      {s.name}
                    </td>
                    <td className="p-2.5 border border-slate-200">
                      {s.batch} ({s.section || 'A'})
                    </td>
                    <td
                      className={`p-2.5 border border-slate-200 text-right font-bold ${
                        s.attendance >= 88 ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {s.attendance}%
                    </td>
                    <td className="p-2.5 border border-slate-200 text-center space-x-1 whitespace-nowrap">
                      {(['Present', 'Late', 'Absent'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStudentStatus(s, st)}
                          className={`px-2.5 py-1 rounded-lg font-bold ${
                            status === st
                              ? st === 'Present'
                                ? 'bg-emerald-600 text-white'
                                : st === 'Late'
                                  ? 'bg-amber-500 text-slate-950'
                                  : 'bg-red-600 text-white'
                              : 'bg-white border border-slate-300 text-slate-700'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </td>
                    <td className="p-2.5 border border-slate-200 text-center">
                      {status === 'Absent' ? (
                        <a
                          href={buildAbsenceWhatsApp(s)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>Notify</span>
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Biometric Sync Bridge (ZKTeco API) + Saved Register History */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 space-y-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="font-extrabold text-sm text-slate-950 flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-indigo-950" />
                <span>Biometric Device Sync (ZKTeco Bridge API)</span>
              </h4>
              <p className="text-slate-500 mt-0.5">
                POST punches to <code className="font-mono bg-slate-100 px-1 rounded">/api/biometric/sync</code> with optional <code className="font-mono bg-slate-100 px-1 rounded">X-Biometric-Sync-Key</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchPunches}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200"
              aria-label="Refresh biometric logs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingPunches ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 items-center p-3 rounded-xl bg-slate-50 border border-slate-200">
            <select
              value={testRollNo}
              onChange={(e) => setTestRollNo(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono"
            >
              {state.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} ({s.name.split(' ')[0]})
                </option>
              ))}
            </select>
            <select
              value={testStatus}
              onChange={(e) => setTestStatus(e.target.value as 'Present' | 'Late')}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
            >
              <option value="Present">Present</option>
              <option value="Late">Late</option>
            </select>
            <button
              type="button"
              onClick={handleSimulateBiometricPunch}
              className="px-3 py-1.5 rounded-lg bg-indigo-950 text-amber-300 font-bold"
            >
              Simulate Punch
            </button>
            {punches.length > 0 && (
              <button
                type="button"
                onClick={handleApplyAllBiometricPunches}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
              >
                Apply All ({punches.length})
              </button>
            )}
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1.5">
            {punches.length === 0 ? (
              <p className="text-slate-500">No biometric punches received yet. Use Simulate Punch to test the API.</p>
            ) : (
              punches.slice(0, 20).map((p) => (
                <div
                  key={p.id}
                  className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <strong className="font-mono">{p.rollNo}</strong> ·{' '}
                    <span className="text-slate-500">{p.deviceId}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        p.status === 'Present'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {p.status}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {p.timestamp.slice(11, 19)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 space-y-4 text-xs">
          <h4 className="font-extrabold text-sm text-slate-950">
            Saved Register Sheets History ({state.attendanceRegisters.length})
          </h4>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {state.attendanceRegisters.map((reg) => (
              <div
                key={reg.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 tabular-nums"
              >
                <div>
                  <div className="font-bold text-slate-950">
                    {reg.date} · {reg.className} (Sec {reg.section})
                  </div>
                  <div className="text-[11px] text-slate-600">
                    <span className="text-emerald-700 font-bold">{reg.presentCount} P</span> ·{' '}
                    <span className="text-amber-700 font-bold">{reg.lateCount} L</span> ·{' '}
                    <span className="text-red-600 font-bold">{reg.absentCount} A</span> ({reg.totalCount} total)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDate(reg.date);
                    setBatchFilter(reg.className === 'All Batches' ? 'all' : reg.className);
                    setSectionFilter(reg.section === 'All' ? 'all' : reg.section);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-bold"
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

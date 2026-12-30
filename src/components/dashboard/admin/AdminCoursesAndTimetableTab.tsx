import React, { useState } from 'react';
import { CalendarClock, Plus, Trash2 } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import type { Course, TimetableSlot } from '../../../types/portal';

export function AdminCoursesAndTimetableTab() {
  const { state, saveItem, deleteItem, showToast } = usePortal();

  // Course state
  const [cTitle, setCTitle] = useState('');
  const [cTitleHi, setCTitleHi] = useState('');
  const [cTag, setCTag] = useState('JAC & CBSE · Morning');
  const [cSchedule, setCSchedule] = useState('Mon–Sat · 6:30 AM – 8:30 AM');
  const [cFee, setCFee] = useState('₹900 / month');
  const [cFaculty, setCFaculty] = useState('Md Jamshed Sir & Nitish Sir');
  const [cSyllabus, setCSyllabus] = useState('');

  // Timetable state
  const [ttDay, setTtDay] = useState('Mon–Sat');
  const [ttTime, setTtTime] = useState('4:00 PM – 5:15 PM');
  const [ttBatch, setTtBatch] = useState('Class 10th JAC/CBSE');
  const [ttSubject, setTtSubject] = useState('');
  const [ttFaculty, setTtFaculty] = useState(state.faculty[0]?.name || 'Md Jamshed Sir');
  const [ttRoom, setTtRoom] = useState('Hall A');

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const course: Course = {
      id: `c${Date.now()}`,
      title: cTitle.trim(),
      titleHi: cTitleHi.trim() || cTitle.trim(),
      batchTag: cTag.trim(),
      schedule: cSchedule.trim(),
      fee: cFee.trim(),
      faculty: cFaculty.trim(),
      syllabus: cSyllabus
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    };
    saveItem('courses', course);
    setCTitle('');
    setCTitleHi('');
    setCSyllabus('');
    showToast(`Course "${course.title}" published to public website!`);
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const slot: TimetableSlot = {
      id: `tt${Date.now()}`,
      day: ttDay.trim(),
      time: ttTime.trim(),
      batch: ttBatch,
      subject: ttSubject.trim(),
      faculty: ttFaculty,
      room: ttRoom.trim(),
    };
    saveItem('timetable', slot);
    setTtSubject('');
    showToast(`Added ${slot.subject} to weekly timetable!`);
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Course Builder */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h3 className="font-extrabold text-base text-slate-950">
            Add Course / Academic Batch
          </h3>
          <form onSubmit={handleAddCourse} className="space-y-3 text-xs">
            <input
              required
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              placeholder="Course Title (English)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
            <input
              value={cTitleHi}
              onChange={(e) => setCTitleHi(e.target.value)}
              placeholder="Course Title (Hindi - optional)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-hindi"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={cTag}
                onChange={(e) => setCTag(e.target.value)}
                placeholder="Batch Tag"
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <input
                required
                value={cFee}
                onChange={(e) => setCFee(e.target.value)}
                placeholder="Fee (e.g. ₹1,000 / month)"
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
            <input
              required
              value={cSchedule}
              onChange={(e) => setCSchedule(e.target.value)}
              placeholder="Schedule"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
            <input
              required
              value={cFaculty}
              onChange={(e) => setCFaculty(e.target.value)}
              placeholder="Faculty Mentors"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
            <textarea
              rows={3}
              value={cSyllabus}
              onChange={(e) => setCSyllabus(e.target.value)}
              placeholder="Syllabus highlights (one per line)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-950 text-amber-400 font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Publish Course</span>
            </button>
          </form>
        </div>

        {/* Active Courses */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
          <h3 className="font-extrabold text-base text-slate-950">
            Active Public Courses ({state.courses.length})
          </h3>
          <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
            {state.courses.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="font-extrabold text-sm text-slate-950">{c.title}</div>
                  <div className="text-slate-600">
                    {c.batchTag} · <strong className="text-emerald-700">{c.fee}</strong>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {c.schedule} · {c.faculty}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    deleteItem('courses', c.id);
                    showToast('Course removed', 'info');
                  }}
                  className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg self-start"
                  aria-label="Delete course"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Class Timetable */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <div className="flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-indigo-950" />
          <div>
            <h3 className="font-extrabold text-base text-slate-950">
              Weekly Class Timetable Manager
            </h3>
            <p className="text-xs text-slate-500">
              Students see this schedule live inside their portal.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddSlot} className="grid sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
          <input
            required
            value={ttDay}
            onChange={(e) => setTtDay(e.target.value)}
            placeholder="Days (e.g. Mon–Sat)"
            className="px-3 py-2 rounded-xl border border-slate-300"
          />
          <input
            required
            value={ttTime}
            onChange={(e) => setTtTime(e.target.value)}
            placeholder="Time Slot"
            className="px-3 py-2 rounded-xl border border-slate-300"
          />
          <select
            value={ttBatch}
            onChange={(e) => setTtBatch(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
          >
            <option>Class 6th–7th Tuition</option>
            <option>Class 8th Foundation</option>
            <option>Class 9th Foundation</option>
            <option>Class 10th JAC/CBSE</option>
            <option>Class 11th Science (PCB)</option>
            <option>Class 12th Science (PCM)</option>
            <option>Class 12th Science (PCB)</option>
          </select>
          <input
            required
            value={ttSubject}
            onChange={(e) => setTtSubject(e.target.value)}
            placeholder="Subject"
            className="px-3 py-2 rounded-xl border border-slate-300"
          />
          <select
            value={ttFaculty}
            onChange={(e) => setTtFaculty(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
          >
            {state.faculty.map((f) => (
              <option key={f.id} value={f.name}>
                {f.name}
              </option>
            ))}
          </select>
          <div className="flex gap-1.5">
            <input
              required
              value={ttRoom}
              onChange={(e) => setTtRoom(e.target.value)}
              placeholder="Room"
              className="w-20 px-2.5 py-2 rounded-xl border border-slate-300"
            />
            <button
              type="submit"
              className="flex-1 px-3 py-2 rounded-xl bg-red-600 text-white font-bold"
            >
              Add
            </button>
          </div>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse tabular-nums">
            <thead>
              <tr className="bg-slate-100 text-slate-600">
                <th className="p-2.5 border border-slate-200">Days</th>
                <th className="p-2.5 border border-slate-200">Time</th>
                <th className="p-2.5 border border-slate-200">Batch</th>
                <th className="p-2.5 border border-slate-200">Subject</th>
                <th className="p-2.5 border border-slate-200">Faculty</th>
                <th className="p-2.5 border border-slate-200">Hall</th>
                <th className="p-2.5 border border-slate-200 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {(state.timetable || []).map((slot) => (
                <tr key={slot.id} className="hover:bg-slate-50">
                  <td className="p-2.5 border border-slate-200 font-semibold">{slot.day}</td>
                  <td className="p-2.5 border border-slate-200 font-mono">{slot.time}</td>
                  <td className="p-2.5 border border-slate-200 font-bold">{slot.batch}</td>
                  <td className="p-2.5 border border-slate-200">{slot.subject}</td>
                  <td className="p-2.5 border border-slate-200">{slot.faculty}</td>
                  <td className="p-2.5 border border-slate-200">{slot.room}</td>
                  <td className="p-2.5 border border-slate-200 text-center">
                    <button
                      type="button"
                      onClick={() => deleteItem('timetable', slot.id)}
                      className="text-red-600 p-1 hover:bg-red-50 rounded"
                      aria-label="Delete slot"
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
    </div>
  );
}

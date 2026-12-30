import React, { useState } from 'react';
import { Banknote, Phone, Plus, Trash2 } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import { FACULTY_IMAGES } from '../../../data/seedData';
import type { ExpenseItem, FacultyMember } from '../../../types/portal';

export function AdminFacultyTab() {
  const { state, saveItem, deleteItem, showToast } = usePortal();

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [subjects, setSubjects] = useState('');
  const [experience, setExperience] = useState('5+ Years');
  const [phone, setPhone] = useState('');
  const [salary, setSalary] = useState('15000');
  const [bio, setBio] = useState('');

  const handleAddFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    const member: FacultyMember = {
      id: `f${Date.now()}`,
      name: name.trim(),
      role: role.trim(),
      subjects: subjects.trim(),
      experience: experience.trim(),
      phone: phone.trim(),
      salary: Number(salary) || 15000,
      image: FACULTY_IMAGES.jamshed,
      bio: bio.trim() || 'Dedicated mentor at Goal Coaching Centre, Panki.',
    };
    saveItem('faculty', member);
    setName('');
    setRole('');
    setSubjects('');
    setPhone('');
    setBio('');
    showToast(`Added ${member.name} to GCC Faculty!`);
  };

  const handlePaySalary = (f: FacultyMember) => {
    const amount = f.salary || 15000;
    const monthLabel = new Date().toLocaleDateString('en-GB', {
      month: 'short',
      year: 'numeric',
    });
    const exp: ExpenseItem = {
      id: `ex${Date.now()}`,
      title: `Faculty Stipend — ${f.name} (${monthLabel})`,
      category: 'Faculty Stipend',
      amount,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      note: f.role,
    };
    saveItem('expenses', exp);
    showToast(`Paid ₹${amount.toLocaleString('en-IN')} stipend to ${f.name} (logged to Expenses)!`);
  };

  const totalMonthlyPayroll = state.faculty.reduce((acc, f) => acc + (f.salary || 15000), 0);

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-extrabold text-base text-slate-950">Add Faculty Member</h3>
        <form onSubmit={handleAddFaculty} className="space-y-3 text-xs">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Teacher Name (e.g. Dr. R.K. Sinha)"
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
          <input
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role (e.g. Chemistry Faculty)"
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
          <input
            required
            value={subjects}
            onChange={(e) => setSubjects(e.target.value)}
            placeholder="Subjects Taught"
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              required
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Exp (e.g. 6+ Yrs)"
              className="px-3 py-2 rounded-xl border border-slate-300"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile"
              className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
            />
            <input
              type="number"
              required
              min={1000}
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="Stipend ₹"
              className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
            />
          </div>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Short teaching profile / focus..."
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-indigo-950 text-amber-400 font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add to Faculty Directory</span>
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-base text-slate-950">
              GCC Faculty &amp; Payroll Desk ({state.faculty.length})
            </h3>
            <p className="text-xs text-slate-500">
              Updates sync to the public Faculty section; Pay Stipend logs directly to Expenses.
            </p>
          </div>
          <div className="text-xs font-extrabold text-indigo-950 tabular-nums">
            Monthly Payroll: ₹{totalMonthlyPayroll.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {state.faculty.map((f) => {
            const classCount = (state.timetable || []).filter(
              (t) => t.faculty === f.name,
            ).length;
            return (
              <div
                key={f.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex gap-3 items-start"
              >
                <img
                  src={f.image}
                  alt={f.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
                />
                <div className="flex-1 min-w-0 text-xs space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-extrabold text-slate-950 truncate">{f.name}</div>
                    <button
                      type="button"
                      onClick={() => {
                        deleteItem('faculty', f.id);
                        showToast(`Removed ${f.name}`, 'info');
                      }}
                      className="text-red-600 p-1 hover:bg-red-50 rounded"
                      aria-label={`Remove ${f.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="font-semibold text-indigo-950">{f.role}</div>
                  <div className="text-slate-600">{f.subjects}</div>
                  <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5 tabular-nums">
                    <span>{f.experience}</span>
                    <span aria-hidden="true">·</span>
                    <span>{classCount} Timetable Slots</span>
                    {f.phone && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono inline-flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {f.phone}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="pt-1 flex items-center justify-between gap-2 tabular-nums">
                    <span className="font-mono font-bold text-slate-900">
                      ₹{(f.salary || 15000).toLocaleString('en-IN')}/mo
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePaySalary(f)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
                    >
                      <Banknote className="w-3 h-3" />
                      <span>Pay Stipend</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

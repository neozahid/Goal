import React, { useState } from 'react';
import { Plus, Save, Settings2, Shield, Trash2 } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import type { AdminAccessRole, AdminAccount, SchoolSettings } from '../../../types/portal';

export function AdminSettingsTab() {
  const { state, updateSettings, saveItem, deleteItem, showToast } = usePortal();
  const [form, setForm] = useState<SchoolSettings>({ ...state.settings });

  // New Admin account form
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('Fee Controller');
  const [role, setRole] = useState<AdminAccessRole>('fee-admin');
  const [password, setPassword] = useState('admin123');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    showToast('Tuition centre branding & default settings saved!');
  };

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const account: AdminAccount = {
      id: `adm-${Date.now()}`,
      username: username.trim().toLowerCase(),
      email: email.trim(),
      displayName: displayName.trim(),
      title: title.trim() || role,
      role,
      password: password.trim() || 'admin123',
      active: true,
    };
    saveItem('adminAccounts', account);
    setUsername('');
    setDisplayName('');
    setEmail('');
    showToast(`Added ${account.displayName} (${account.role})!`);
  };

  return (
    <div className="space-y-6">
      {/* Institute Settings */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <div>
          <h3 className="font-extrabold text-lg text-slate-950 flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-indigo-950" />
            <span>Tuition Centre Branding &amp; Defaults</span>
          </h3>
          <p className="text-xs text-slate-500">
            These details power your printed Tuition Report Cards, Test Admit Cards, Fee Receipts, and default session filters.
          </p>
        </div>

        <form onSubmit={handleSaveSettings} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Tuition Centre Name</label>
            <input
              required
              value={form.schoolName}
              onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Short Name</label>
            <input
              required
              value={form.shortName}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Centre Code / Reg. No</label>
            <input
              value={form.affiliationNo}
              onChange={(e) => setForm({ ...form, affiliationNo: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-700 mb-1">Motto / Tagline</label>
            <input
              value={form.motto}
              onChange={(e) => setForm({ ...form, motto: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Office Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block font-bold text-slate-700 mb-1">Campus Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Default Session</label>
            <input
              value={form.defaultSession}
              onChange={(e) => setForm({ ...form, defaultSession: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Default Exam Name</label>
            <input
              value={form.defaultExam}
              onChange={(e) => setForm({ ...form, defaultExam: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Pass Percentage (%)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={form.passPercentage}
              onChange={(e) => setForm({ ...form, passPercentage: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-950 hover:bg-red-600 text-amber-300 font-extrabold inline-flex items-center gap-2 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Settings</span>
            </button>
          </div>
        </form>
      </div>

      {/* Authorized Multi-Admin & Fee Controller Access */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <div>
          <h3 className="font-extrabold text-lg text-slate-950 flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-600" />
            <span>Authorized Admin &amp; Fee Controller Accounts</span>
          </h3>
          <p className="text-xs text-slate-500">
            Grant role-based logins for Directors (super-admin), Fee Controllers (fee-admin — opens directly on Fees), and Academic Coordinators.
          </p>
        </div>

        <form onSubmit={handleAddAdmin} className="grid sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
          <input
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Full Name"
            className="px-3 py-2 rounded-xl border border-slate-300"
          />
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
          />
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="px-3 py-2 rounded-xl border border-slate-300"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as AdminAccessRole)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
          >
            <option value="super-admin">Super Admin</option>
            <option value="fee-admin">Fee Controller</option>
            <option value="academic-admin">Academic Admin</option>
          </select>
          <input
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add User</span>
          </button>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Designation / Title"
            className="px-3 py-2 rounded-xl border border-slate-300 sm:col-span-2 lg:col-span-6"
          />
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600">
                <th className="p-2.5 border border-slate-200">Name &amp; Title</th>
                <th className="p-2.5 border border-slate-200">Username</th>
                <th className="p-2.5 border border-slate-200">Email</th>
                <th className="p-2.5 border border-slate-200">Role</th>
                <th className="p-2.5 border border-slate-200 text-center">Status</th>
                <th className="p-2.5 border border-slate-200 text-center w-14">Del</th>
              </tr>
            </thead>
            <tbody>
              {state.adminAccounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-slate-50">
                  <td className="p-2.5 border border-slate-200">
                    <div className="font-bold text-slate-950">{acc.displayName}</div>
                    <div className="text-[11px] text-slate-500">{acc.title}</div>
                  </td>
                  <td className="p-2.5 border border-slate-200 font-mono">{acc.username}</td>
                  <td className="p-2.5 border border-slate-200">{acc.email}</td>
                  <td className="p-2.5 border border-slate-200">
                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-950 font-bold">
                      {acc.role}
                    </span>
                  </td>
                  <td className="p-2.5 border border-slate-200 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        saveItem('adminAccounts', { ...acc, active: !acc.active })
                      }
                      className={`px-2.5 py-1 rounded-lg font-bold ${
                        acc.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {acc.active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="p-2.5 border border-slate-200 text-center">
                    {acc.username !== 'jamshed' && (
                      <button
                        type="button"
                        onClick={() => {
                          deleteItem('adminAccounts', acc.id);
                          showToast(`Removed ${acc.displayName}`, 'info');
                        }}
                        className="text-red-600 p-1"
                        aria-label={`Delete ${acc.displayName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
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

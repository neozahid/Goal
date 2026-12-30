import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import { exportAuditLogExcel } from '../../../utils/excelHelpers';

export function AdminAuditTab() {
  const { state, showToast } = usePortal();
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');

  const modules = useMemo(
    () => Array.from(new Set(state.activityLogs.map((l) => l.module))),
    [state.activityLogs],
  );

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.activityLogs.filter((l) => {
      if (moduleFilter !== 'all' && l.module !== moduleFilter) return false;
      if (!q) return true;
      return (
        l.actorName.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q) ||
        l.module.toLowerCase().includes(q)
      );
    });
  }, [moduleFilter, search, state.activityLogs]);

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-lg text-slate-950 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            <span>Immutable Activity Audit Log</span>
          </h3>
          <p className="text-xs text-slate-500">
            Append-only history of administrative creates, edits, deletions, approvals, and settings changes ({filteredLogs.length} entries).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, action..."
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs w-48"
          />
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
          >
            <option value="all">All Modules</option>
            {modules.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              exportAuditLogExcel(filteredLogs);
              showToast('Exported Audit Log Excel (.xlsx)!');
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse tabular-nums">
          <thead>
            <tr className="bg-slate-100 text-slate-600">
              <th className="p-2.5 border border-slate-200 whitespace-nowrap">Timestamp</th>
              <th className="p-2.5 border border-slate-200">Actor</th>
              <th className="p-2.5 border border-slate-200">Module</th>
              <th className="p-2.5 border border-slate-200">Action</th>
              <th className="p-2.5 border border-slate-200">Details</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td className="p-2.5 border border-slate-200 font-mono text-slate-500 whitespace-nowrap">
                  {l.createdAt}
                </td>
                <td className="p-2.5 border border-slate-200 font-bold text-slate-950">
                  {l.actorName}
                </td>
                <td className="p-2.5 border border-slate-200">
                  <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold capitalize">
                    {l.module}
                  </span>
                </td>
                <td className="p-2.5 border border-slate-200 font-semibold text-indigo-950">
                  {l.action}
                </td>
                <td className="p-2.5 border border-slate-200 text-slate-700">{l.details}</td>
              </tr>
            ))}
            {filteredLogs.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-500">
                  No audit records match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

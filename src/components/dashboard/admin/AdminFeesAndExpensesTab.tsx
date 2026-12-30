import React, { useMemo, useState } from 'react';
import { CheckCheck, FileSpreadsheet, MessageCircle, Plus, Printer, Trash2 } from 'lucide-react';
import { usePortal } from '../../../context/PortalContext';
import { MONTHS } from '../../../data/seedData';
import type { ExpenseItem, Student } from '../../../types/portal';
import { downloadTextFile, formatWhatsAppReminderUrl } from '../../../utils/portalHelpers';

export function AdminFeesAndExpensesTab() {
  const { state, saveItem, deleteItem, showToast, triggerPrint } = usePortal();

  const [batchFilter, setBatchFilter] = useState('all');
  const [onlyDefaulters, setOnlyDefaulters] = useState(false);
  const [bulkMonth, setBulkMonth] = useState<string>('Dec');

  // Expense form
  const [expTitle, setExpTitle] = useState('');
  const [expCat, setExpCat] = useState<ExpenseItem['category']>('Printing & OMR');
  const [expAmount, setExpAmount] = useState('');
  const [expNote, setExpNote] = useState('');

  const batches = useMemo(
    () => Array.from(new Set(state.students.map((s) => s.batch))),
    [state.students],
  );

  const summary = useMemo(() => {
    let collected = 0;
    let pending = 0;
    state.students.forEach((s) => {
      const paidCount = MONTHS.filter((m) => Boolean(s.feeMonths?.[m])).length;
      collected += paidCount * s.feeAmount;
      pending += (12 - paidCount) * s.feeAmount;
    });
    const expenses = (state.expenses || []).reduce((acc, e) => acc + e.amount, 0);
    return {
      collected,
      pending,
      expenses,
      net: collected - expenses,
    };
  }, [state.expenses, state.students]);

  const visibleStudents = useMemo(() => {
    return state.students.filter((s) => {
      if (batchFilter !== 'all' && s.batch !== batchFilter) return false;
      if (onlyDefaulters && !MONTHS.some((m) => !s.feeMonths?.[m])) return false;
      return true;
    });
  }, [batchFilter, onlyDefaulters, state.students]);

  const toggleMonth = (student: Student, month: string) => {
    const nextMonths = {
      ...(student.feeMonths || {}),
      [month]: !student.feeMonths?.[month],
    };
    saveItem('students', { ...student, feeMonths: nextMonths });
    showToast(
      `${student.name} · ${month}: ${nextMonths[month] ? 'Marked Paid' : 'Marked Pending'}`,
    );
  };

  const handleBulkCollectMonth = () => {
    if (visibleStudents.length === 0) return;
    let updated = 0;
    visibleStudents.forEach((s) => {
      if (!s.feeMonths?.[bulkMonth]) {
        saveItem('students', {
          ...s,
          feeMonths: { ...(s.feeMonths || {}), [bulkMonth]: true },
        });
        updated += 1;
      }
    });
    showToast(
      updated > 0
        ? `Marked ${bulkMonth} Paid for ${updated} students!`
        : `All visible students already paid for ${bulkMonth}.`,
    );
  };

  const exportExpensesCSV = () => {
    const header = ['Date', 'Title', 'Category', 'Amount (INR)', 'Note'];
    const rows = (state.expenses || []).map((ex) =>
      [ex.date, `"${ex.title}"`, ex.category, ex.amount, `"${ex.note || ''}"`].join(','),
    );
    downloadTextFile(
      `GCC_Panki_Expenses_${new Date().toISOString().slice(0, 10)}.csv`,
      [header.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8',
    );
    showToast('Exported Expense Ledger CSV!');
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!amt || amt <= 0) {
      showToast('Enter a valid expense amount', 'error');
      return;
    }
    const entry: ExpenseItem = {
      id: `ex${Date.now()}`,
      title: expTitle.trim(),
      category: expCat,
      amount: amt,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      note: expNote.trim(),
    };
    saveItem('expenses', entry);
    setExpTitle('');
    setExpAmount('');
    setExpNote('');
    showToast(`Recorded expense: ₹${amt}`);
  };

  return (
    <div className="space-y-6">
      {/* Financial Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Total Collected</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            ₹{summary.collected.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Pending Fee Dues</div>
          <div className="text-2xl font-extrabold text-red-600 mt-1">
            ₹{summary.pending.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Coaching Expenses</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">
            ₹{summary.expenses.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Net Balance</div>
          <div className="text-2xl font-extrabold text-indigo-950 mt-1">
            ₹{summary.net.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Jan-Dec Fee Matrix */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-lg text-slate-950">
              Jan–Dec Fee Matrix &amp; Bulk Collection
            </h3>
            <p className="text-xs text-slate-500">
              Toggle individual months, bulk-mark a month for a batch, print receipts, or send
              WhatsApp reminders.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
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
            <button
              type="button"
              onClick={() => setOnlyDefaulters((v) => !v)}
              className={`px-3 py-2 rounded-xl font-bold border transition-colors ${
                onlyDefaulters
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-slate-50 text-slate-700 border-slate-300'
              }`}
            >
              {onlyDefaulters ? 'Showing Due Only' : 'Show Only Pending'}
            </button>
            <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
              <select
                value={bulkMonth}
                onChange={(e) => setBulkMonth(e.target.value)}
                className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-bold"
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleBulkCollectMonth}
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark {bulkMonth} Paid</span>
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[11px] text-left border-collapse tabular-nums">
            <thead>
              <tr className="bg-slate-100 text-slate-600">
                <th className="p-2 border border-slate-200">Student</th>
                <th className="p-2 border border-slate-200">Fee/Mo</th>
                {MONTHS.map((m) => (
                  <th key={m} className="p-2 border border-slate-200 text-center">
                    {m}
                  </th>
                ))}
                <th className="p-2 border border-slate-200 text-center">Receipt &amp; Alert</th>
              </tr>
            </thead>
            <tbody>
              {visibleStudents.map((s) => {
                const pending = MONTHS.filter((m) => !s.feeMonths?.[m]);
                const paidList = MONTHS.filter((m) => Boolean(s.feeMonths?.[m]));
                const lastPaid = paidList[paidList.length - 1];
                return (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="p-2 border border-slate-200 font-bold whitespace-nowrap">
                      {s.name}
                      <div className="text-[10px] font-mono text-slate-400">{s.id}</div>
                    </td>
                    <td className="p-2 border border-slate-200 font-mono">₹{s.feeAmount}</td>
                    {MONTHS.map((m) => {
                      const paid = Boolean(s.feeMonths?.[m]);
                      return (
                        <td key={m} className="p-1.5 border border-slate-200 text-center">
                          <button
                            type="button"
                            onClick={() => toggleMonth(s, m)}
                            className={`w-7 py-1 rounded text-[10px] font-extrabold ${
                              paid
                                ? 'bg-emerald-600 text-white'
                                : 'bg-rose-50 text-red-700 border border-rose-200'
                            }`}
                          >
                            {paid ? 'P' : '-'}
                          </button>
                        </td>
                      );
                    })}
                    <td className="p-2 border border-slate-200 text-center whitespace-nowrap space-x-1">
                      {lastPaid && (
                        <button
                          type="button"
                          onClick={() =>
                            triggerPrint({ kind: 'fee-receipt', student: s, month: lastPaid })
                          }
                          className="px-2 py-1 rounded bg-slate-900 text-amber-300 font-bold inline-flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" />
                          <span>{lastPaid}</span>
                        </button>
                      )}
                      {pending.length > 0 ? (
                        <a
                          href={formatWhatsAppReminderUrl(s, pending)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>{pending.length} Due</span>
                        </a>
                      ) : (
                        <span className="text-emerald-700 font-bold ml-1">Clear</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Coaching Expense Ledger */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200">
          <h3 className="font-extrabold text-base text-slate-950 mb-3">
            Record Coaching Expense
          </h3>
          <form onSubmit={handleAddExpense} className="space-y-3 text-xs">
            <input
              required
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
              placeholder="Expense Title (e.g. OMR Printing / Hall Rent)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={expCat}
                onChange={(e) => setExpCat(e.target.value as ExpenseItem['category'])}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                <option value="Rent">Rent</option>
                <option value="Printing & OMR">Printing &amp; OMR</option>
                <option value="Faculty Stipend">Faculty Stipend</option>
                <option value="Utilities">Utilities</option>
                <option value="Other">Other</option>
              </select>
              <input
                type="number"
                required
                min={1}
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                placeholder="Amount (₹)"
                className="px-3 py-2 rounded-xl border border-slate-300 font-mono"
              />
            </div>
            <input
              value={expNote}
              onChange={(e) => setExpNote(e.target.value)}
              placeholder="Note (optional)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-950 text-amber-400 font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Expense Entry</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-extrabold text-base text-slate-950">
              Expense &amp; Stipend Ledger ({(state.expenses || []).length})
            </h3>
            <button
              type="button"
              onClick={exportExpensesCSV}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {(state.expenses || []).map((ex) => (
              <div
                key={ex.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-slate-950">{ex.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {ex.category} · {ex.date}
                    {ex.note ? ` · ${ex.note}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 tabular-nums">
                  <strong className="text-red-600 font-mono">
                    ₹{ex.amount.toLocaleString('en-IN')}
                  </strong>
                  <button
                    type="button"
                    onClick={() => {
                      deleteItem('expenses', ex.id);
                      showToast('Expense removed', 'info');
                    }}
                    className="text-red-600 p-1 hover:bg-red-50 rounded"
                    aria-label="Delete expense"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

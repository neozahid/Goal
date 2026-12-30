import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export function ToastBanner() {
  const { toast } = usePortal();

  if (!toast) return null;

  const toneStyles =
    toast.tone === 'error'
      ? 'bg-red-700 text-white border-red-800'
      : toast.tone === 'info'
        ? 'bg-indigo-950 text-amber-300 border-indigo-900'
        : 'bg-emerald-700 text-white border-emerald-800';

  const Icon =
    toast.tone === 'error'
      ? AlertCircle
      : toast.tone === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print fixed bottom-5 right-5 z-[100] max-w-sm px-4 py-3 rounded-xl border shadow-lg flex items-center gap-2.5 text-xs font-semibold transition-all duration-150 ${toneStyles}`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span>{toast.text}</span>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import type { Notice } from '../../types';

// Shows an action result for a few seconds. A new notice object shows it again.
export default function Toast({ notice }: { notice?: Notice | null }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setHidden(false);
    const timer = setTimeout(() => setHidden(true), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!notice || hidden) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-sm items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-lg ring-1 ring-slate-200 sm:right-6 sm:bottom-6 sm:left-auto"
    >
      {notice.ok ? <CircleCheck className="size-5 shrink-0 text-emerald-600" /> : <CircleAlert className="size-5 shrink-0 text-red-600" />}
      <p className="flex-1 text-sm">{notice.message}</p>
      <button type="button" onClick={() => setHidden(true)} aria-label="ปิด" className="text-slate-400 hover:text-slate-700">
        <X className="size-4" />
      </button>
    </div>
  );
}

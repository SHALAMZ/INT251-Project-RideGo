import { useState } from 'react';
import { UserCheck, Users } from 'lucide-react';
import Button from '../Button';
import ConfirmDialog from './ConfirmDialog';
import StatusBadge from '../StatusBadge';
import { formatSeat } from '../../utils/format';
import type { PassengerSelection, SeatPassenger } from '../../utils/passengers';
import { useActionFetcher } from '../../utils/useActionFetcher';

// One passenger line: checkbox, name or number, seat and check-in status
export function PassengerRow({ passenger: p, selection }: { passenger: SeatPassenger; selection: PassengerSelection }) {
  return (
    <label className={`flex items-center gap-2 py-1 text-sm ${p.checkedIn ? 'text-slate-400' : 'cursor-pointer'}`}>
      <input
        type="checkbox"
        className="size-4 shrink-0 accent-blue-600"
        aria-label={`เลือก ${p.label} ที่นั่ง ${formatSeat(p.seat)} (${p.bookingId})`}
        disabled={p.checkedIn}
        checked={p.checkedIn || selection.isSelected(p.key)}
        onChange={() => selection.toggle(p.key)}
      />
      <span className="min-w-0 flex-1 truncate text-left">{p.label}</span>
      <span className="shrink-0 text-slate-500">ที่นั่ง {formatSeat(p.seat)}</span>
      <StatusBadge status={p.checkedIn ? 'checked-in' : 'not-checked-in'} />
    </label>
  );
}

// Toolbar ("เลือกทั้งหมด", count, button) + one confirmation for all selected passengers
export default function BulkCheckIn({ selection }: { selection: PassengerSelection }) {
  const [isOpen, setIsOpen] = useState(false);
  const { send, busy, error, clearError } = useActionFetcher(() => setIsOpen(false));
  const { chosen } = selection;

  function confirm() {
    const form = new FormData();
    form.append('intent', 'bulk-check-in');
    chosen.forEach((p) => form.append('passenger', p.key));
    send(form);
  }

  function close() {
    if (busy) return;
    clearError();
    setIsOpen(false);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4 text-sm">
        <label className="flex items-center gap-2 font-medium">
          <input
            type="checkbox"
            className="size-4 accent-blue-600"
            checked={selection.allSelected}
            disabled={selection.openCount === 0}
            ref={(el) => { if (el) el.indeterminate = selection.someSelected; }}
            onChange={selection.toggleAll}
          />
          เลือกทั้งหมด
        </label>
        <span className="text-slate-500">เลือกแล้ว {chosen.length} คน</span>
      </div>
      <Button type="button" small disabled={chosen.length === 0} onClick={() => setIsOpen(true)}>
        <UserCheck className="size-4" /> เช็กอินที่เลือก ({chosen.length})
      </Button>

      {isOpen && (
        <ConfirmDialog
          icon={Users}
          title={`เช็กอิน ${chosen.length} คน`}
          description="ยืนยันว่าผู้โดยสารเหล่านี้ขึ้นรถแล้ว รวมถึงการแก้ไขเที่ยวรถที่จบไปแล้ว"
          confirmLabel="ยืนยันเช็กอินทั้งหมด"
          busy={busy}
          error={error}
          onConfirm={confirm}
          onCancel={close}
        >
          <ul className="max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 text-sm">
            {chosen.map((p) => (
              <li key={p.key} className="flex justify-between gap-2 px-3 py-2">
                <span className="truncate">{p.label} · ที่นั่ง {formatSeat(p.seat)}</span>
                <span className="shrink-0 text-slate-500">{p.bookingId}</span>
              </li>
            ))}
          </ul>
        </ConfirmDialog>
      )}
    </div>
  );
}

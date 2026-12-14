import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import Button from '../Button';
import Modal from '../Modal';

export interface ConfirmDialogProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  confirmLabel: string;
  danger?: boolean; // red confirm button for destructive actions
  busy?: boolean; // request in progress: buttons are disabled
  error?: string; // shown inside the dialog when the request fails
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode; // optional extra content, e.g. a passenger list
}

// Replaces the browser's confirm() with a styled dialog
export default function ConfirmDialog({ icon: Icon, title, description, confirmLabel, danger = false, busy = false, error, onConfirm, onCancel, children }: ConfirmDialogProps) {
  return (
    <Modal onClose={onCancel}>
      <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
        <span className={`grid size-12 shrink-0 place-items-center rounded-full ${danger ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
          <Icon className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold">{title}</h2>
          {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
        </div>
      </div>
      {children && <div className="mt-4">{children}</div>}
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" autoFocus disabled={busy} onClick={onCancel}>ยกเลิก</Button>
        <Button type="button" variant={danger ? 'destructive' : 'primary'} disabled={busy} onClick={onConfirm}>
          {busy ? 'กำลังบันทึก...' : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

import { useState, type ReactNode } from 'react';
import Button, { type Variant } from '../Button';
import ConfirmDialog, { type ConfirmDialogProps } from './ConfirmDialog';
import { useActionFetcher } from '../../utils/useActionFetcher';

type DialogText = Omit<ConfirmDialogProps, 'onConfirm' | 'onCancel' | 'children' | 'busy' | 'error'>;

interface ConfirmButtonProps extends DialogText {
  intent: string; 
  id: string;
  variant?: Variant;
  ariaLabel?: string;
  children: ReactNode; 
}

// ปุ่มนี้จะแสดง dialog ให้ยืนยันก่อนส่งคำขอ และจะค้างไว้พร้อมแสดง error จนกว่า action จะสำเร็จ
export default function ConfirmButton({ intent, id, variant = 'outline', ariaLabel, children, ...dialog }: ConfirmButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { send, busy, error, clearError } = useActionFetcher(() => setIsOpen(false));

  function close() {
    if (busy) return; // รอให้คำขอตอบกลับก่อน
    clearError();
    setIsOpen(false);
  }

  return (
    <>
      <Button type="button" small variant={variant} aria-label={ariaLabel} title={ariaLabel} onClick={() => setIsOpen(true)}>
        {children}
      </Button>
      {isOpen && (
        <ConfirmDialog {...dialog} busy={busy} error={error} onConfirm={() => send({ intent, id })} onCancel={close} />
      )}
    </>
  );
}

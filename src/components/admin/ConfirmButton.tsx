import { useState, type ReactNode } from 'react';
import Button, { type Variant } from '../Button';
import ConfirmDialog, { type ConfirmDialogProps } from './ConfirmDialog';
import { useActionFetcher } from '../../utils/useActionFetcher';

type DialogText = Omit<ConfirmDialogProps, 'onConfirm' | 'onCancel' | 'children' | 'busy' | 'error'>;

interface ConfirmButtonProps extends DialogText {
  intent: string; // sent to the route action together with id
  id: string;
  variant?: Variant;
  ariaLabel?: string;
  children: ReactNode; // button content
}

// A small button that asks first. The request is sent only when the admin confirms,
// and the dialog stays open (showing any error) until the action succeeds.
export default function ConfirmButton({ intent, id, variant = 'outline', ariaLabel, children, ...dialog }: ConfirmButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { send, busy, error, clearError } = useActionFetcher(() => setIsOpen(false));

  function close() {
    if (busy) return; // wait for the response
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

import { useState, type ReactNode } from 'react';
import { useSubmit } from 'react-router';
import Button, { type Variant } from './Button';
import ConfirmDialog, { type ConfirmDialogProps } from './ConfirmDialog';

interface ConfirmButtonProps extends Omit<ConfirmDialogProps, 'onConfirm' | 'onCancel' | 'children'> {
  intent: string; // sent to the route action together with id
  id: string;
  variant?: Variant;
  ariaLabel?: string;
  children: ReactNode; // button content
}

// A small button that asks first, then posts { intent, id } to the current route action
export default function ConfirmButton({ intent, id, variant = 'outline', ariaLabel, children, ...dialog }: ConfirmButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const submit = useSubmit();

  function confirm() {
    setIsOpen(false);
    submit({ intent, id }, { method: 'post' });
  }

  return (
    <>
      <Button type="button" small variant={variant} aria-label={ariaLabel} title={ariaLabel} onClick={() => setIsOpen(true)}>
        {children}
      </Button>
      {isOpen && <ConfirmDialog {...dialog} onConfirm={confirm} onCancel={() => setIsOpen(false)} />}
    </>
  );
}

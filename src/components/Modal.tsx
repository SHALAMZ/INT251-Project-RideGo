import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  onClose: () => void;
  children: ReactNode;
}

// Dark overlay + centered panel (a bottom sheet on small screens). Escape closes it.
export default function Modal({ onClose, children }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef(document.activeElement); // element to focus again after closing

  // Move focus into the dialog, and give it back when the dialog closes
  useEffect(() => {
    if (!panelRef.current?.contains(document.activeElement)) panelRef.current?.focus();
    const previous = previousFocus.current;
    return () => {
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.stopPropagation(); // only the top dialog closes
        onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="w-full max-w-md rounded-t-2xl bg-white p-6 pb-8 shadow-xl outline-none sm:rounded-2xl sm:pb-6"
        onClick={(e) => e.stopPropagation()} // clicks inside the panel do not close it
      >
        {children}
      </div>
    </div>
  );
}

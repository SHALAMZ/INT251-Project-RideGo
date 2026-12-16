import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  onClose: () => void;
  children: ReactNode;
}

// แสดงพื้นหลังมืดกับกล่องกลางจอ (เป็นแผงด้านล่างบนจอเล็ก) และปิดได้ด้วยปุ่ม Escape
export default function Modal({ onClose, children }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef(document.activeElement); // คืนโฟกัสให้จุดเดิมหลังปิด dialog

  // ย้ายโฟกัสเข้า dialog และคืนโฟกัสให้จุดเดิมเมื่อปิด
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
        e.stopPropagation(); // ปิดเฉพาะ dialog ชั้นบนสุด
        onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="w-full max-w-md rounded-t-2xl bg-white p-6 pb-8 shadow-xl outline-none sm:rounded-2xl sm:pb-6"
        onClick={(e) => e.stopPropagation()} // คลิกในกล่องแล้วไม่ให้ปิด dialog
      >
        {children}
      </div>
    </div>
  );
}

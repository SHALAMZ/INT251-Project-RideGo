import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface FormFieldProps {
  label: string;
  error?: string;
  icon?: LucideIcon; // shown inside the input on the left
  children: ReactNode;
}

export default function FormField({ label, error, icon: Icon, children }: FormFieldProps) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium text-slate-700">
      {label}
      {Icon ? (
        <span className="relative [&_input]:pl-10 [&_select]:pl-10">
          <Icon className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-blue-600" />
          {children}
        </span>
      ) : (
        children
      )}
      {error && <span className="text-xs font-normal text-red-600">{error}</span>}
    </label>
  );
}

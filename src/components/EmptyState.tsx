import type { ReactNode } from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  message: string;
  children?: ReactNode;
}

export default function EmptyState({ icon: Icon = Inbox, message, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center text-slate-500">
      <Icon className="size-10 text-slate-300" />
      <p>{message}</p>
      {children}
    </div>
  );
}

import type { LucideIcon } from 'lucide-react';
import Card from '../Card';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
}

export default function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <Card className="flex items-center gap-4">
      <span className="grid size-11 place-items-center rounded-lg bg-blue-50 text-blue-600">
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </Card>
  );
}

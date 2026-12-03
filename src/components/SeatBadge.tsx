import { seatStatus, type SeatTone } from '../utils/trips';

const TONES: Record<SeatTone, { dot: string; text: string }> = {
  green: { dot: 'bg-emerald-500', text: 'text-emerald-700' },
  amber: { dot: 'bg-amber-500', text: 'text-amber-700' },
  red: { dot: 'bg-red-500', text: 'text-red-700' },
  gray: { dot: 'bg-slate-400', text: 'text-slate-500' },
};

export default function SeatBadge({ seatsLeft, capacity }: { seatsLeft: number; capacity: number }) {
  const { tone, label } = seatStatus(seatsLeft, capacity);
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${TONES[tone].text}`}>
      <span className={`size-2 shrink-0 rounded-full ${TONES[tone].dot}`} />
      {label}
    </span>
  );
}

import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  size?: number;
  onChange?: (value: number) => void; // when given, stars become clickable
}

export default function StarRating({ value, size = 16, onChange }: StarRatingProps) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value.toFixed(1)} จาก 5 ดาว`}>
      {[1, 2, 3, 4, 5].map((s) => {
        const star = (
          <Star size={size} className={s <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'} />
        );
        return onChange ? (
          <button key={s} type="button" className="p-1" onClick={() => onChange(s)} aria-label={`${s} ดาว`}>
            {star}
          </button>
        ) : (
          <span key={s}>{star}</span>
        );
      })}
    </span>
  );
}

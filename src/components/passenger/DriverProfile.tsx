import { BadgeCheck, UserRound } from 'lucide-react';
import type { Booking, Driver } from '../../types';
import Card from '../Card';
import StarRating from '../StarRating';

interface DriverProfileProps {
  driver: Driver;
  averageRating: number;
  completedTrips: number;
  reviews: Booking[];
}

export default function DriverProfile({ driver, averageRating, completedTrips, reviews }: DriverProfileProps) {
  return (
    <Card>
      <h2 className="mb-4 font-semibold">ข้อมูลคนขับ</h2>
      <div className="flex items-center gap-4">
        {driver.photo ? (
          <img src={driver.photo} alt={driver.name} className="size-16 rounded-full object-cover" />
        ) : (
          <UserRound className="size-16 rounded-full bg-slate-100 p-3 text-slate-400" />
        )}
        <div className="min-w-0">
          <p className="text-lg font-semibold">{driver.name}</p>
          <div className="flex flex-wrap items-center gap-x-2 text-sm text-slate-500">
            <span className="text-base font-bold text-slate-900">{averageRating ? averageRating.toFixed(1) : '-'}</span>
            <span>/ 5</span>
            <StarRating value={averageRating} />
            <span>({reviews.length} รีวิว)</span>
          </div>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
            <BadgeCheck className="size-4 text-blue-600" /> เดินทางสำเร็จ {completedTrips} เที่ยว
          </p>
        </div>
      </div>

      <h3 className="mt-5 mb-2 text-sm font-semibold text-slate-700">รีวิวจากผู้โดยสาร</h3>
      {reviews.length === 0 && <p className="text-sm text-slate-500">ยังไม่มีรีวิว</p>}
      <ul className="divide-y divide-slate-100">
        {reviews.map((r) => (
          <li key={r.id} className="py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">{r.passengerName}</span>
              <StarRating value={r.rating ?? 0} size={14} />
            </div>
            {r.review && <p className="mt-1 text-sm text-slate-600">{r.review}</p>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

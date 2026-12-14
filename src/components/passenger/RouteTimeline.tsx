import type { TripView } from '../../types';
import { formatDuration, formatTime } from '../../utils/format';

// Departure on the left, dashed route line in the middle, arrival on the right
export default function RouteTimeline({ trip }: { trip: TripView }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(72px,1.3fr)_minmax(0,1fr)] items-center gap-2 sm:gap-4">
      <div className="min-w-0">
        <p className="text-xl font-bold sm:text-2xl">{formatTime(trip.departureTime)}</p>
        <p className="truncate text-sm font-semibold">{trip.origin.province}</p>
        <p className="truncate text-xs text-slate-500">{trip.origin.name}</p>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-slate-600">
          {formatDuration(trip.departureTime, trip.arrivalTime)}
        </span>
        <div className="flex w-full items-center">
          <span className="size-3 shrink-0 rounded-full border-[3px] border-blue-600 bg-white" />
          <span className="mx-1 flex-1 border-t-2 border-dashed border-blue-300" />
          <span className="size-3 shrink-0 rounded-full bg-blue-600 ring-4 ring-blue-100" />
        </div>
      </div>

      <div className="min-w-0 text-right">
        <p className="text-xl font-bold sm:text-2xl">{formatTime(trip.arrivalTime)}</p>
        <p className="truncate text-sm font-semibold">{trip.destination.province}</p>
        <p className="truncate text-xs text-slate-500">{trip.destination.name}</p>
      </div>
    </div>
  );
}

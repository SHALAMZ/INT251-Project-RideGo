import { SteeringWheel } from 'lucide-react';
import type { VehicleType } from '../../types';
import { formatSeat } from '../../utils/format';

interface SeatPreviewProps {
  vehicleType: VehicleType;
  capacity: number;
  bookedSeats: number[];
  selectedSeats: number[];
}

const AISLE = 0;
const DRIVER = -1;

// Builds the seat plan, front of the vehicle first. Thai vehicles have the driver on the right.
// Van: 3 seats per row. Bus: 2 + aisle + 2 per row.
function buildRows(vehicleType: VehicleType, capacity: number): number[][] {
  const seats = Array.from({ length: capacity }, (_, i) => i + 1);
  const rows: number[][] = [];
  if (vehicleType === 'Van') {
    rows.push([1, AISLE, DRIVER]);
    for (let i = 1; i < capacity; i += 3) rows.push(seats.slice(i, i + 3));
  } else {
    rows.push([AISLE, AISLE, AISLE, AISLE, DRIVER]);
    for (let i = 0; i < capacity; i += 4) {
      const [a, b, c, d] = seats.slice(i, i + 4);
      rows.push([a ?? AISLE, b ?? AISLE, AISLE, c ?? AISLE, d ?? AISLE]);
    }
  }
  return rows;
}

function seatClass(seat: number, booked: number[], selected: number[]) {
  if (selected.includes(seat)) return 'border-blue-600 bg-blue-600 text-white';
  if (booked.includes(seat)) return 'border-slate-300 bg-slate-300 text-slate-500';
  return 'border-slate-300 bg-white text-slate-700';
}

const LEGEND = [
  { label: 'ที่นั่งว่าง', color: 'border-slate-300 bg-white' },
  { label: 'ที่นั่งถูกจองแล้ว', color: 'border-slate-300 bg-slate-300' },
  { label: 'ที่นั่งที่เลือก', color: 'border-blue-600 bg-blue-600' },
];

// Display only: shows where each seat number is. Seats are chosen in the dropdowns.
export default function SeatPreview({ vehicleType, capacity, bookedSeats, selectedSeats }: SeatPreviewProps) {
  const rows = buildRows(vehicleType, capacity);
  const columns = vehicleType === 'Van' ? 'grid-cols-3' : 'grid-cols-[1fr_1fr_0.6fr_1fr_1fr]';

  return (
    <div>
      <div className={`mx-auto rounded-[28px] ${vehicleType === 'Van' ? 'max-w-48' : 'max-w-64'} border-2 border-slate-200 bg-slate-50 px-4 pt-3 pb-4`}>
        <p className="mb-3 text-center text-[11px] font-medium tracking-wide text-slate-400">หน้ารถ</p>
        <div className="flex flex-col gap-2" aria-hidden="true">
          {rows.map((row, r) => (
            <div key={r} className={`grid ${columns} gap-2`}>
              {row.map((seat, c) =>
                seat === DRIVER ? (
                  <span key={c} className="grid aspect-square place-items-center rounded-lg bg-slate-200 text-slate-500">
                    <SteeringWheel className="size-5" />
                  </span>
                ) : seat === AISLE ? (
                  <span key={c} />
                ) : (
                  // Seat shape: rounded back with a small headrest bar
                  <span
                    key={c}
                    className={`flex aspect-square flex-col items-center justify-center rounded-t-xl rounded-b-md border-2 text-xs font-semibold ${seatClass(seat, bookedSeats, selectedSeats)}`}
                  >
                    <span className="mb-0.5 h-1 w-4 rounded-full bg-current opacity-30" />
                    {formatSeat(seat)}
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-600">
        {LEGEND.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <span className={`size-3.5 rounded border-2 ${item.color}`} />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

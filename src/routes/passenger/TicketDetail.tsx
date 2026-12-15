import { Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { ArrowLeft, Star, Ticket, TicketX } from 'lucide-react';
import { bookingsApi, loadAll } from '../../api';
import { buttonClass } from '../../components/Button';
import Card from '../../components/Card';
import StarRating from '../../components/StarRating';
import StatusBadge from '../../components/StatusBadge';
import VehicleBadge from '../../components/VehicleBadge';
import { formatDate, formatSeats, formatTHB, formatTime } from '../../utils/format';
import { bookingStatus, canReview, showCheckInCode } from '../../utils/bookingStatus';
import { toTripView, VEHICLE_LABEL } from '../../utils/trips';

export async function ticketLoader({ params }: LoaderFunctionArgs) {
  const [booking, data] = await Promise.all([bookingsApi.get(params.id ?? ''), loadAll()]);
  const trip = data.trips.find((t) => t.id === booking.tripId);
  if (!trip) throw new Response('ไม่พบเที่ยวรถของตั๋วนี้', { status: 404 });
  return { booking, trip: toTripView(trip, data) };
}

export default function TicketDetail() {
  const { booking, trip } = useLoaderData<typeof ticketLoader>();
  const status = bookingStatus(booking, trip);

  const details = [
    ['รหัสการจอง', booking.id],
    ['ผู้โดยสาร', booking.passengerName],
    ['เบอร์โทร', booking.phone],
    ['วันที่เดินทาง', formatDate(trip.departureTime)],
    ['เวลา', `${formatTime(trip.departureTime)} – ${formatTime(trip.arrivalTime)} น.`],
    ['ประเภทรถ', VEHICLE_LABEL[trip.vehicleType]],
    ['หมายเลขที่นั่ง', formatSeats(booking.seatNumbers)],
    ['ยอดชำระ', formatTHB(booking.totalPrice)],
  ];

  return (
    <div className="flex flex-col gap-5">
      <Link to="/tickets" className="flex items-center gap-1 text-sm text-blue-600"><ArrowLeft className="size-4" /> ตั๋วของฉัน</Link>
      <Card className="grid gap-6 md:grid-cols-[minmax(0,1fr)_220px]">
        <div className="min-w-0">
          <div className="flex items-start gap-3">
            <VehicleBadge type={trip.vehicleType} />
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-bold sm:text-xl">{trip.origin.province} → {trip.destination.province}</h1>
              <p className="text-sm text-slate-500">{trip.origin.name} → {trip.destination.name}</p>
            </div>
            <StatusBadge status={status} />
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd className="text-sm font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 p-4 text-center">
          {showCheckInCode(booking, trip) ? (
            <>
              <p className="flex items-center gap-1 text-xs text-slate-500"><Ticket className="size-4" /> รหัสการจอง</p>
              <p className="mt-2 font-mono text-3xl font-bold tracking-wider text-blue-700 break-all">{booking.id}</p>
              <p className="mt-2 text-xs text-slate-500">แจ้งรหัสนี้กับเจ้าหน้าที่ตอนเช็กอิน</p>
            </>
          ) : (
            <>
              <TicketX className="size-10 text-slate-300" />
              <p className="mt-2 text-xs text-slate-500">ตั๋วนี้ไม่สามารถใช้เช็กอินได้แล้ว</p>
            </>
          )}
        </div>
      </Card>

      <Card>
        {booking.rating !== null ? (
          <>
            <h2 className="mb-2 font-semibold">คะแนนที่คุณให้ {trip.driver.name}</h2>
            <StarRating value={booking.rating} size={20} />
            {booking.review && <p className="mt-2 text-sm text-slate-600">{booking.review}</p>}
          </>
        ) : canReview(booking, trip) ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600">การเดินทางเสร็จสิ้นแล้ว ให้คะแนนคนขับ {trip.driver.name} ได้เลย</p>
            <Link to={`/tickets/${booking.id}/review`} className={buttonClass()}>
              <Star className="size-4" /> ให้คะแนนการเดินทาง
            </Link>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            {status === 'no-show' && 'คุณไม่ได้เช็กอินในเที่ยวนี้ จึงไม่สามารถให้คะแนนได้ หากขึ้นรถจริงกรุณาติดต่อเจ้าหน้าที่'}
            {status === 'cancelled' && 'การจองนี้ถูกยกเลิกแล้ว'}
            {!['no-show', 'cancelled'].includes(status) && 'คุณสามารถให้คะแนนคนขับได้หลังจากเช็กอินและเดินทางเสร็จสิ้น'}
          </p>
        )}
      </Card>
    </div>
  );
}

import { useState } from 'react';
import { Link, useLoaderData, type ActionFunctionArgs } from 'react-router';
import { CircleCheck, Pencil, Plus, Trash2, UserCheck } from 'lucide-react';
import { loadAll, manualCheckIn, tripsApi } from '../../api';
import Button, { buttonClass } from '../../components/Button';
import Card from '../../components/Card';
import ConfirmButton from '../../components/ConfirmButton';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import VehicleBadge from '../../components/VehicleBadge';
import { formatDate, formatSeats, formatTHB, formatTime } from '../../utils/format';
import type { Booking, TripView } from '../../types';
import { failure, SERVER_ERROR, success } from '../../utils/notice';
import { useActionFetcher } from '../../utils/useActionFetcher';
import { routeName, toTripView } from '../../utils/trips';

export async function adminTripsLoader() {
  const data = await loadAll();
  const trips = data.trips
    .map((t) => toTripView(t, data))
    .sort((a, b) => b.departureTime.localeCompare(a.departureTime));
  return { trips, bookings: data.bookings.filter((b) => b.status !== 'cancelled') };
}

// One action handles every button; "intent" tells which one was clicked
export async function adminTripsAction({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  const id = String(form.get('id'));
  const intent = form.get('intent');
  try {
    if (intent === 'delete') {
      await tripsApi.remove(id);
      return success('ลบเที่ยวรถเรียบร้อยแล้ว');
    }
    if (intent === 'complete') {
      await tripsApi.update(id, { status: 'completed' });
      return success('บันทึกจบเที่ยวเรียบร้อยแล้ว');
    }
    const error = await manualCheckIn(id); // intent "check-in": id is a booking id here
    return error ? failure(error) : success('เช็กอินผู้โดยสารเรียบร้อยแล้ว');
  } catch {
    return failure(SERVER_ERROR);
  }
}

// Shows who checked in before the admin completes a trip. Absent passengers are NOT checked in automatically.
function CompleteTripDialog({ trip, bookings, onClose }: { trip: TripView; bookings: Booking[]; onClose: () => void }) {
  const { send, busy, error } = useActionFetcher(onClose); // the dialog closes only after success
  const checkedIn = bookings.filter((b) => b.status === 'checked-in');
  const missing = bookings.filter((b) => b.status === 'confirmed');
  const count = (list: Booking[]) => list.reduce((sum, b) => sum + b.seatNumbers.length, 0);


  return (
    <ConfirmDialog
      icon={CircleCheck}
      title={`จบเที่ยว ${routeName(trip)}`}
      description={`${formatDate(trip.departureTime)} ${formatTime(trip.departureTime)} น.`}
      confirmLabel="ยืนยันจบเที่ยว"
      busy={busy}
      error={error}
      onConfirm={() => send({ intent: 'complete', id: trip.id })}
      onCancel={() => !busy && onClose()}
    >
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-lg bg-emerald-50 p-3">
          <p className="text-2xl font-bold text-emerald-700">{count(checkedIn)}</p>
          <p className="text-xs text-emerald-700">เช็กอินแล้ว</p>
        </div>
        <div className="rounded-lg bg-slate-100 p-3">
          <p className="text-2xl font-bold text-slate-700">{count(missing)}</p>
          <p className="text-xs text-slate-600">ยังไม่เช็กอิน</p>
        </div>
      </div>
      {missing.length > 0 && (
        <>
          <p className="mt-4 mb-2 text-sm text-slate-600">ผู้โดยสารที่ยังไม่เช็กอินจะถูกบันทึกว่า "ไม่ได้เข้าร่วมเดินทาง" แก้ไขได้ก่อนจบเที่ยว:</p>
          <ul className="max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
            {missing.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{b.passengerName}</span>
                  <span className="text-xs text-slate-500">{b.id} · ที่นั่ง {formatSeats(b.seatNumbers)}</span>
                </span>
                <ConfirmButton intent="check-in" id={b.id} icon={UserCheck} title="ยืนยันการเช็กอิน"
                  description={`ยืนยันว่า ${b.passengerName} ขึ้นรถแล้ว?`} confirmLabel="เช็กอิน">
                  <UserCheck className="size-4" /> เช็กอิน
                </ConfirmButton>
              </li>
            ))}
          </ul>
        </>
      )}
    </ConfirmDialog>
  );
}

export default function AdminTrips() {
  const { trips, bookings } = useLoaderData<typeof adminTripsLoader>();
  const [completingId, setCompletingId] = useState(''); // trip shown in the completion dialog
  const completing = trips.find((t) => t.id === completingId);
  return (
    <div className="flex flex-col gap-5">
      {completing && (
        <CompleteTripDialog
          trip={completing}
          bookings={bookings.filter((b) => b.tripId === completing.id)}
          onClose={() => setCompletingId('')}
        />
      )}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold sm:text-2xl">จัดการเที่ยวรถ</h1>
        <Link to="/admin/trips/new" className={buttonClass('primary', true)}><Plus className="size-4" /> เพิ่มเที่ยวรถ</Link>
      </div>
      <Card className="overflow-hidden p-0!">
        {trips.length === 0 ? (
          <EmptyState message="ยังไม่มีเที่ยวรถ เริ่มเพิ่มเที่ยวแรกได้เลย" />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-cards w-full">
              <thead>
                <tr><th>เส้นทาง</th><th>ออกเดินทาง</th><th>คนขับ</th><th>ที่นั่งว่าง</th><th>ราคา</th><th>สถานะ</th><th>จัดการ</th></tr>
              </thead>
              <tbody>
                {trips.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div className="flex items-center gap-2 font-semibold lg:whitespace-nowrap">
                        <VehicleBadge type={t.vehicleType} small /> {routeName(t)}
                      </div>
                    </td>
                    <td data-label="ออกเดินทาง" className="lg:whitespace-nowrap">
                      <span>{formatDate(t.departureTime)} <br className="hidden lg:block" /><span className="text-slate-500">{formatTime(t.departureTime)} น.</span></span>
                    </td>
                    <td data-label="คนขับ" className="lg:whitespace-nowrap">{t.driver.name}</td>
                    <td data-label="ที่นั่งว่าง">{t.seatsLeft}/{t.capacity}</td>
                    <td data-label="ราคา">{formatTHB(t.price)}</td>
                    <td data-label="สถานะ"><StatusBadge status={t.status} /></td>
                    <td data-label="จัดการ">
                      <div className="flex gap-1">
                        <Link to={`/admin/trips/${t.id}/edit`} className={buttonClass('outline', true)} aria-label="แก้ไข" title="แก้ไข">
                          <Pencil className="size-4" />
                        </Link>
                        {t.status === 'scheduled' && (
                          <Button type="button" small onClick={() => setCompletingId(t.id)} title="จบการเดินทาง">
                            <CircleCheck className="size-4" /> จบเที่ยว
                          </Button>
                        )}
                        <ConfirmButton intent="delete" id={t.id} variant="danger" ariaLabel="ลบ" icon={Trash2} danger
                          title="ลบเที่ยวรถนี้?" description={`${routeName(t)} และการจองทั้งหมดของเที่ยวนี้จะถูกลบ และกู้คืนไม่ได้`} confirmLabel="ลบเที่ยวรถ">
                          <Trash2 className="size-4" />
                        </ConfirmButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

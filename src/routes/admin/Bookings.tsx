import { useState } from 'react';
import { useActionData, useLoaderData, type ActionFunctionArgs } from 'react-router';
import { Search, Ticket, UserCheck, X } from 'lucide-react';
import { bookingsApi, manualCheckIn } from '../../api';
import { ticketsLoader } from '../Tickets';
import Card from '../../components/Card';
import ConfirmButton from '../../components/ConfirmButton';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import Toast from '../../components/Toast';
import type { Notice } from '../../types';
import { formatDate, formatSeats, formatTHB, formatTime } from '../../utils/format';
import { bookingStatus } from '../../utils/bookingStatus';
import { routeName } from '../../utils/trips';

// Reuses the passenger tickets loader: bookings joined with their trips
export const bookingsLoader = ticketsLoader;

// "intent" tells which button was clicked: manual check-in or cancel
export async function bookingsAction({ request }: ActionFunctionArgs): Promise<Notice> {
  const form = await request.formData();
  const id = String(form.get('id'));
  if (form.get('intent') === 'check-in') {
    const error = await manualCheckIn(id);
    return error ? { ok: false, message: error } : { ok: true, message: `เช็กอิน ${id} เรียบร้อยแล้ว` };
  }
  // Cancelling frees the seats, because seat availability ignores cancelled bookings
  await bookingsApi.update(id, { status: 'cancelled' });
  return { ok: true, message: `ยกเลิกการจอง ${id} แล้ว` };
}

export default function Bookings() {
  const { tickets } = useLoaderData<typeof bookingsLoader>();
  const notice = useActionData<typeof bookingsAction>();
  const [search, setSearch] = useState('');

  const text = search.trim().toLowerCase();
  const shown = tickets.filter(
    (t) => t.passengerName.toLowerCase().includes(text) || t.phone.includes(text) || t.id.toLowerCase().includes(text),
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold sm:text-2xl">รายการจองของผู้โดยสาร</h1>
        <label className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="ค้นหาชื่อ เบอร์โทร หรือรหัสจอง" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>
      <Toast notice={notice} />
      <Card className="overflow-hidden p-0!">
        {shown.length === 0 ? (
          <EmptyState icon={Ticket} message="ไม่พบรายการจอง" />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-cards w-full">
              <thead>
                <tr><th>รหัสจอง</th><th>ผู้โดยสาร</th><th>เที่ยวรถ</th><th>ที่นั่ง</th><th>ยอดชำระ</th><th>สถานะ</th><th></th></tr>
              </thead>
              <tbody>
                {shown.map((t) => {
                  const status = bookingStatus(t, t.trip);
                  const canCheckIn = t.status === 'confirmed' && t.trip.status !== 'cancelled';
                  return (
                    <tr key={t.id}>
                      <td className="font-semibold lg:whitespace-nowrap">{t.id}</td>
                      <td data-label="ผู้โดยสาร" className="lg:whitespace-nowrap"><span>{t.passengerName}<br /><span className="text-slate-500">{t.phone}</span></span></td>
                      <td data-label="เที่ยวรถ" className="lg:whitespace-nowrap"><span>{routeName(t.trip)}<br /><span className="text-slate-500">{formatDate(t.trip.departureTime)} {formatTime(t.trip.departureTime)}</span></span></td>
                      <td data-label="ที่นั่ง" className="lg:max-w-40">{formatSeats(t.seatNumbers)}</td>
                      <td data-label="ยอดชำระ">{formatTHB(t.totalPrice)}</td>
                      <td data-label="สถานะ"><StatusBadge status={status} /></td>
                      <td data-label={canCheckIn ? 'จัดการ' : undefined}>
                        <div className="flex gap-1">
                          {canCheckIn && (
                            <ConfirmButton intent="check-in" id={t.id} icon={UserCheck} confirmLabel="ยืนยันเช็กอิน"
                              title={t.trip.status === 'completed' ? 'แก้ไขการเช็กอิน' : 'ยืนยันการเช็กอิน'}
                              description={t.trip.status === 'completed'
                                ? `เที่ยวรถนี้จบแล้ว ยืนยันว่า ${t.passengerName} (${t.id}) ขึ้นรถจริง?`
                                : `ยืนยันเช็กอิน ${t.passengerName} (${t.id})?`}>
                              <UserCheck className="size-4" /> เช็กอิน
                            </ConfirmButton>
                          )}
                          {status === 'confirmed' && (
                            <ConfirmButton intent="cancel" id={t.id} variant="danger" icon={X} danger confirmLabel="ยกเลิกการจอง"
                              title={`ยกเลิกการจอง ${t.id}?`} description={`ที่นั่งของ ${t.passengerName} จะถูกปล่อยให้ผู้อื่นจองได้`}>
                              <X className="size-4" /> ยกเลิก
                            </ConfirmButton>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

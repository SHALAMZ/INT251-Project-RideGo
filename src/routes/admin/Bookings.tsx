import { useState } from 'react';
import { useLoaderData, type ActionFunctionArgs } from 'react-router';
import { Search, Ticket, UserCheck, X } from 'lucide-react';
import { bookingsApi, checkInPassengers, manualCheckIn } from '../../api';
import { ticketsLoader } from "../passenger/Tickets";
import BulkCheckIn, { PassengerRow } from '../../components/admin/BulkCheckIn';
import Card from '../../components/Card';
import ConfirmButton from '../../components/admin/ConfirmButton';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatSeats, formatTHB, formatTime } from '../../utils/format';
import { bookingStatus } from '../../utils/bookingStatus';
import { bulkResult, failure, SERVER_ERROR, success } from '../../utils/notice';
import { checkedSeats, passengersOf, usePassengerSelection } from '../../utils/passengers';
import { routeName } from '../../utils/trips';

export const bookingsLoader = ticketsLoader;

// จัดการการเช็กอิน การเช็กอินหลายคน และการยกเลิกการจอง
export async function bookingsAction({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  const intent = form.get('intent');

  // เช็กอินผู้โดยสารหลายคนพร้อมกัน
  if (intent === 'bulk-check-in') {
    return bulkResult(await checkInPassengers(form.getAll('passenger').map(String)));
  }

  const id = String(form.get('id'));

  try {
    // เช็กอินจากรายการจอง
    if (intent === 'check-in') {
      const error = await manualCheckIn(id);
      return error ? failure(error) : success(`เช็กอิน ${id} เรียบร้อยแล้ว`);
    }

    // ถ้าเป็นการยกเลิกการจอง ให้เปลี่ยนสถานะเป็น cancelled
    await bookingsApi.update(id, { status: 'cancelled' });
    return success(`ยกเลิกการจอง ${id} แล้ว`);
  } catch {
    return failure(SERVER_ERROR);
  }
}

type BookingRow = Awaited<ReturnType<typeof bookingsLoader>>['tickets'][number];

// ตรวจสอบว่าการจองยังมีผู้โดยสารที่สามารถเช็กอินได้หรือไม่
const canCheckIn = (t: BookingRow) =>
  t.status !== 'cancelled' && t.trip.status !== 'cancelled' && checkedSeats(t).length < t.seatNumbers.length;

export default function Bookings() {
  const { tickets } = useLoaderData<typeof bookingsLoader>();
  const [search, setSearch] = useState('');

  const text = search.trim().toLowerCase();

  // ค้นหาจากชื่อผู้โดยสาร เบอร์โทร หรือรหัสจอง
  const shown = tickets.filter(
    (t) => t.passengerName.toLowerCase().includes(text) || t.phone.includes(text) || t.id.toLowerCase().includes(text),
  );

  const selection = usePassengerSelection(shown.filter(canCheckIn).flatMap(passengersOf));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold sm:text-2xl">รายการจองของผู้โดยสาร</h1>

        <label className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="ค้นหาชื่อ เบอร์โทร หรือรหัสจอง"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>

      <Card>
        <BulkCheckIn selection={selection} />
      </Card>

      {/* ตารางรายการจอง */}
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
                  const eligible = canCheckIn(t);

                  return (
                    <tr key={t.id}>
                      <td className="font-semibold lg:whitespace-nowrap">{t.id}</td>

                      <td data-label="ผู้โดยสาร" className="max-lg:flex-col max-lg:items-stretch max-lg:gap-1">
                        <div className="w-full lg:min-w-64">
                          <p className="text-left">{t.passengerName} <span className="text-slate-500">{t.phone}</span></p>
                          {eligible && passengersOf(t).map((p) => (
                            <PassengerRow key={p.key} passenger={p} selection={selection} />
                          ))}
                        </div>
                      </td>

                      <td data-label="เที่ยวรถ" className="lg:whitespace-nowrap">
                        <span>{routeName(t.trip)}<br />
                          <span className="text-slate-500">{formatDate(t.trip.departureTime)} {formatTime(t.trip.departureTime)}</span>
                        </span>
                      </td>

                      <td data-label="ที่นั่ง" className="lg:max-w-40">{formatSeats(t.seatNumbers)}</td>
                      <td data-label="ยอดชำระ">{formatTHB(t.totalPrice)}</td>

                      <td data-label="สถานะ">
                        <span className="flex flex-col items-end gap-1 lg:items-start">
                          <StatusBadge status={status} />
                          {t.seatNumbers.length > 1 && (
                            <span className="text-xs text-slate-500">
                              เช็กอิน {checkedSeats(t).length}/{t.seatNumbers.length} คน
                            </span>
                          )}
                        </span>
                      </td>

                      <td data-label={eligible ? 'จัดการ' : undefined}>
                        <div className="flex gap-1">
                          {eligible && (
                            <ConfirmButton
                              intent="check-in"
                              id={t.id}
                              icon={UserCheck}
                              confirmLabel="ยืนยันเช็กอิน"
                              title={t.trip.status === 'completed' ? 'แก้ไขการเช็กอิน' : 'ยืนยันการเช็กอิน'}
                              description={t.trip.status === 'completed'
                                ? `เที่ยวรถนี้จบแล้ว ยืนยันว่า ${t.passengerName} (${t.id}) ขึ้นรถจริง?`
                                : `ยืนยันเช็กอิน ${t.passengerName} (${t.id})?`}
                            >
                              <UserCheck className="size-4" /> เช็กอิน
                            </ConfirmButton>
                          )}

                          {status === 'confirmed' && (
                            <ConfirmButton
                              intent="cancel"
                              id={t.id}
                              variant="danger"
                              icon={X}
                              danger
                              confirmLabel="ยกเลิกการจอง"
                              title={`ยกเลิกการจอง ${t.id}?`}
                              description={`ที่นั่งของ ${t.passengerName} จะถูกปล่อยให้ผู้อื่นจองได้`}
                            >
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
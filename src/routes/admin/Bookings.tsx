import { useState } from 'react';
import { useLoaderData, type ActionFunctionArgs } from 'react-router';
import { Search, Ticket, UserCheck, Users, X } from 'lucide-react';
import { bookingsApi, manualCheckIn } from '../../api';
import { ticketsLoader } from '../Tickets';
import Button from '../../components/Button';
import Card from '../../components/Card';
import ConfirmButton from '../../components/ConfirmButton';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatSeats, formatTHB, formatTime } from '../../utils/format';
import { bookingStatus } from '../../utils/bookingStatus';
import { failure, SERVER_ERROR, success } from '../../utils/notice';
import { routeName } from '../../utils/trips';
import { useActionFetcher } from '../../utils/useActionFetcher';

// Reuses the passenger tickets loader: bookings joined with their trips
export const bookingsLoader = ticketsLoader;

// "intent" tells which button was clicked: check-in, bulk check-in or cancel
export async function bookingsAction({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  const intent = form.get('intent');

  if (intent === 'bulk-check-in') {
    const ids = form.getAll('id').map(String);
    const failed: string[] = [];
    // One booking at a time, reusing the same rules as a single manual check-in
    for (const id of ids) {
      const error = await manualCheckIn(id).catch(() => `${id}: ${SERVER_ERROR}`);
      if (error) failed.push(error);
    }
    const done = ids.length - failed.length;
    if (failed.length === 0) return success(`เช็กอินสำเร็จ ${done} รายการ`);
    const message = `สำเร็จ ${done} รายการ · ไม่สำเร็จ ${failed.length} รายการ: ${failed.join(', ')}`;
    // Partial success: return normally so the list refreshes; total failure keeps the page data
    return done > 0 ? { ok: false, message } : failure(message);
  }

  const id = String(form.get('id'));
  try {
    if (intent === 'check-in') {
      const error = await manualCheckIn(id);
      return error ? failure(error) : success(`เช็กอิน ${id} เรียบร้อยแล้ว`);
    }
    // Cancelling frees the seats, because seat availability ignores cancelled bookings
    await bookingsApi.update(id, { status: 'cancelled' });
    return success(`ยกเลิกการจอง ${id} แล้ว`);
  } catch {
    return failure(SERVER_ERROR);
  }
}

type BookingRow = Awaited<ReturnType<typeof bookingsLoader>>['tickets'][number];

// Only bookings that are not checked in yet and not cancelled can be checked in by the admin
const canCheckIn = (t: BookingRow) => t.status === 'confirmed' && t.trip.status !== 'cancelled';

export default function Bookings() {
  const { tickets } = useLoaderData<typeof bookingsLoader>();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const bulk = useActionFetcher(() => setIsBulkOpen(false));

  const text = search.trim().toLowerCase();
  const shown = tickets.filter(
    (t) => t.passengerName.toLowerCase().includes(text) || t.phone.includes(text) || t.id.toLowerCase().includes(text),
  );

  // Checked-in bookings drop out of the selection by themselves after the data refreshes
  const chosen = tickets.filter((t) => selected.includes(t.id) && canCheckIn(t));
  const selectable = shown.filter(canCheckIn);
  const allSelected = selectable.length > 0 && selectable.every((t) => selected.includes(t.id));
  const someSelected = selectable.some((t) => selected.includes(t.id));

  function toggle(id: string) {
    setSelected(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  }

  function toggleAll() {
    const ids = selectable.map((t) => t.id);
    setSelected(allSelected ? selected.filter((id) => !ids.includes(id)) : [...new Set([...selected, ...ids])]);
  }

  function checkInSelected() {
    const form = new FormData();
    form.append('intent', 'bulk-check-in');
    chosen.forEach((t) => form.append('id', t.id));
    bulk.send(form);
  }

  function closeBulk() {
    if (bulk.busy) return;
    bulk.clearError();
    setIsBulkOpen(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold sm:text-2xl">รายการจองของผู้โดยสาร</h1>
        <label className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="ค้นหาชื่อ เบอร์โทร หรือรหัสจอง" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>

      {/* Bulk check-in toolbar */}
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 text-sm">
          <label className="flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              className="size-4 accent-blue-600"
              checked={allSelected}
              disabled={selectable.length === 0}
              ref={(el) => { if (el) el.indeterminate = someSelected && !allSelected; }}
              onChange={toggleAll}
            />
            เลือกทั้งหมด
          </label>
          <span className="text-slate-500">เลือกแล้ว {chosen.length} รายการ</span>
        </div>
        <Button type="button" small disabled={chosen.length === 0} onClick={() => setIsBulkOpen(true)}>
          <UserCheck className="size-4" /> เช็กอินที่เลือก ({chosen.length})
        </Button>
      </Card>

      {isBulkOpen && (
        <ConfirmDialog
          icon={Users}
          title={`เช็กอิน ${chosen.length} รายการ`}
          description="ยืนยันว่าผู้โดยสารเหล่านี้ขึ้นรถแล้ว รวมถึงการแก้ไขเที่ยวรถที่จบไปแล้ว"
          confirmLabel="ยืนยันเช็กอินทั้งหมด"
          busy={bulk.busy}
          error={bulk.error}
          onConfirm={checkInSelected}
          onCancel={closeBulk}
        >
          <ul className="max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 text-sm">
            {chosen.map((t) => (
              <li key={t.id} className="flex justify-between gap-2 px-3 py-2">
                <span className="truncate">{t.passengerName}</span>
                <span className="shrink-0 text-slate-500">{t.id}</span>
              </li>
            ))}
          </ul>
        </ConfirmDialog>
      )}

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
                      <td className="font-semibold lg:whitespace-nowrap">
                        {eligible ? (
                          <label className="flex items-center gap-2">
                            <input type="checkbox" className="size-4 accent-blue-600" aria-label={`เลือก ${t.id}`}
                              checked={selected.includes(t.id)} onChange={() => toggle(t.id)} />
                            {t.id}
                          </label>
                        ) : (
                          <span className="lg:pl-6">{t.id}</span>
                        )}
                      </td>
                      <td data-label="ผู้โดยสาร" className="lg:whitespace-nowrap"><span>{t.passengerName}<br /><span className="text-slate-500">{t.phone}</span></span></td>
                      <td data-label="เที่ยวรถ" className="lg:whitespace-nowrap"><span>{routeName(t.trip)}<br /><span className="text-slate-500">{formatDate(t.trip.departureTime)} {formatTime(t.trip.departureTime)}</span></span></td>
                      <td data-label="ที่นั่ง" className="lg:max-w-40">{formatSeats(t.seatNumbers)}</td>
                      <td data-label="ยอดชำระ">{formatTHB(t.totalPrice)}</td>
                      <td data-label="สถานะ"><StatusBadge status={status} /></td>
                      <td data-label={eligible ? 'จัดการ' : undefined}>
                        <div className="flex gap-1">
                          {eligible && (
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

import { useState, type FormEvent } from 'react';
import { useActionData, useNavigation, useSubmit, type ActionFunctionArgs } from 'react-router';
import { Camera, CameraOff, CircleCheck, CircleX, QrCode, Ticket } from 'lucide-react';
import { bookingsApi, tripsApi } from '../../api';
import { ApiError } from '../../api/client';
import Button from '../../components/Button';
import Card from '../../components/Card';
import FormField from '../../components/FormField';
import { formatSeats } from '../../utils/format';
import { checkedSeats } from '../../utils/passengers';
import { useQrScanner } from '../../utils/useQrScanner';

type Result = { ok: boolean; message: string };

export async function checkInAction({ request }: ActionFunctionArgs): Promise<Result> {
  const form = await request.formData();
  const bookingId = String(form.get('bookingId')).trim().toUpperCase();
  try {
    const booking = await bookingsApi.get(bookingId);
    const trip = await tripsApi.get(booking.tripId);
    if (booking.status === 'cancelled') return { ok: false, message: `การจอง ${booking.id} ถูกยกเลิกแล้ว` };
    const remaining = booking.seatNumbers.filter((s) => !checkedSeats(booking).includes(s));
    if (remaining.length === 0) return { ok: false, message: `${booking.id} เช็กอินไปแล้ว` };
    if (trip.status !== 'scheduled') return { ok: false, message: 'เที่ยวรถนี้ปิดการเช็กอินแล้ว หากผู้โดยสารขึ้นรถจริง ให้แก้ไขที่หน้ารายการจอง' };
    // Scanning the QR checks in every passenger of the booking who has not boarded yet
    await bookingsApi.update(booking.id, { status: 'checked-in', checkedInSeats: booking.seatNumbers });
    return { ok: true, message: `เช็กอินสำเร็จ: ${booking.passengerName} · ที่นั่ง ${formatSeats(remaining)}` };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { ok: false, message: `ไม่พบการจอง ${bookingId} หรือเที่ยวรถของการจองนี้` };
    throw error;
  }
}

export default function CheckIn() {
  const result = useActionData<typeof checkInAction>();
  const isChecking = useNavigation().state === 'submitting';
  const submit = useSubmit();
  const [bookingId, setBookingId] = useState('');
  const [error, setError] = useState('');

  const checkIn = (id: string) => submit({ bookingId: id }, { method: 'post' });
  const scanner = useQrScanner('qr-reader', checkIn);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!bookingId.trim()) return setError('กรุณากรอกรหัสการจอง');
    setError('');
    checkIn(bookingId);
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-bold sm:text-2xl">เช็กอินผู้โดยสาร</h1>
      {result && (
        <p className={`flex items-center gap-2 rounded-lg p-3 text-sm font-medium ${result.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
          {result.ok ? <CircleCheck className="size-5 shrink-0" /> : <CircleX className="size-5 shrink-0" />}
          {result.message}
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><QrCode className="size-5 text-blue-600" /> สแกน QR Code</h2>
          <div id="qr-reader" className="mb-3 aspect-square w-full max-w-sm overflow-hidden rounded-lg bg-slate-900 sm:aspect-video lg:aspect-square" />
          {scanner.error && <p className="mb-3 text-sm text-red-600">{scanner.error}</p>}
          {scanner.isScanning ? (
            <Button variant="outline" onClick={scanner.stop} className="w-full sm:w-auto"><CameraOff className="size-5" /> ปิดกล้อง</Button>
          ) : (
            <Button onClick={scanner.start} className="w-full sm:w-auto"><Camera className="size-5" /> เปิดกล้อง</Button>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">หรือกรอกรหัสการจอง</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField label="รหัสการจอง" icon={Ticket} error={error}>
              <input className="input uppercase" value={bookingId} placeholder="BK-1008" onChange={(e) => setBookingId(e.target.value)} />
            </FormField>
            <Button type="submit" disabled={isChecking}>{isChecking ? 'กำลังตรวจสอบ...' : 'เช็กอิน'}</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

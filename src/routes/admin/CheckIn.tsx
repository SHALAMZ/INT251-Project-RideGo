import { useState, type FormEvent } from 'react';
import { useActionData, useNavigation, useSubmit, type ActionFunctionArgs } from 'react-router';
import { CircleCheck, CircleX, Ticket } from 'lucide-react';
import { bookingsApi, tripsApi } from '../../api';
import { ApiError } from '../../api/client';
import Button from '../../components/Button';
import Card from '../../components/Card';
import FormField from '../../components/FormField';
import { formatSeats } from '../../utils/format';
import { checkedSeats } from '../../utils/passengers';

type Result = { ok: boolean; message: string };

// ตรวจสอบรหัสการจองและเช็กอินผู้โดยสารทั้งหมดในรายการนั้น
export async function checkInAction({ request }: ActionFunctionArgs): Promise<Result> {
  const form = await request.formData();
  const bookingId = String(form.get('bookingId')).trim().toUpperCase();

  try {
    const booking = await bookingsApi.get(bookingId);
    const trip = await tripsApi.get(booking.tripId);

    if (booking.status === 'cancelled') {
      return { ok: false, message: `การจอง ${booking.id} ถูกยกเลิกแล้ว` };
    }

    const remaining = booking.seatNumbers.filter((s) => !checkedSeats(booking).includes(s));

    if (remaining.length === 0) {
      return { ok: false, message: `${booking.id} เช็กอินไปแล้ว` };
    }

    if (trip.status !== 'scheduled') {
      return { ok: false, message: 'เที่ยวรถนี้ปิดการเช็กอินแล้ว หากผู้โดยสารขึ้นรถจริง ให้แก้ไขที่หน้ารายการจอง' };
    }

    await bookingsApi.update(booking.id, {
      status: 'checked-in',
      checkedInSeats: booking.seatNumbers,
    });

    return {
      ok: true,
      message: `เช็กอินสำเร็จ: ${booking.passengerName} · ที่นั่ง ${formatSeats(remaining)}`,
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { ok: false, message: `ไม่พบการจอง ${bookingId} หรือเที่ยวรถของการจองนี้` };
    }

    throw error;
  }
}

export default function CheckIn() {
  const result = useActionData<typeof checkInAction>();

  const isChecking = useNavigation().state === 'submitting';

  const submit = useSubmit();

  const [bookingId, setBookingId] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!bookingId.trim()) {
      return setError('กรุณากรอกรหัสการจอง');
    }

    setError('');
    submit({ bookingId }, { method: 'post' });
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-bold sm:text-2xl">เช็กอินผู้โดยสาร</h1>

      {/* แสดงผลการเช็กอิน */}
      {result && (
        <p className={`flex items-center gap-2 rounded-lg p-3 text-sm font-medium ${result.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
          {result.ok ? <CircleCheck className="size-5 shrink-0" /> : <CircleX className="size-5 shrink-0" />}
          {result.message}
        </p>
      )}

      <Card className="w-full max-w-md">
        <h2 className="mb-3 font-semibold">กรอกรหัสการจอง</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormField label="รหัสการจอง" icon={Ticket} error={error}>
            <input
              className="input uppercase"
              value={bookingId}
              placeholder="BK-1008"
              onChange={(e) => setBookingId(e.target.value)}
            />
          </FormField>

          <Button type="submit" disabled={isChecking}>
            {isChecking ? 'กำลังตรวจสอบ...' : 'เช็กอิน'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
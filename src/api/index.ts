import { createResource } from './client';
import type { AppData, Booking, Driver, Location, Trip } from '../types';
import { checkedSeats } from '../utils/passengers';

export const locationsApi = createResource<Location>('locations');
export const driversApi = createResource<Driver>('drivers');
export const tripsApi = createResource<Trip>('trips');
export const bookingsApi = createResource<Booking>('bookings');

export async function loadAll(): Promise<AppData> {
  const [locations, drivers, trips, bookings] = await Promise.all([
    locationsApi.list(),
    driversApi.list(),
    tripsApi.list(),
    bookingsApi.list(),
  ]);
  return { locations, drivers, trips, bookings };
}

// ผู้ดูแลเช็กอินได้จากหน้ารายการจองหรือ dialog หลังจบทริป
// เช็กอินเฉพาะที่นั่งที่ระบุ ถ้าไม่ระบุจะเช็กอินผู้โดยสารที่ยังไม่ได้เช็กอินทุกคน
// ใช้ได้แม้เที่ยวรถจบแล้ว เพื่อแก้ไขกรณีที่ลืมเช็กอิน
export async function manualCheckIn(bookingId: string, seats?: number[]): Promise<string | null> {
  const booking = await bookingsApi.get(bookingId);
  const trip = await tripsApi.get(booking.tripId);
  if (booking.status === 'cancelled' || trip.status === 'cancelled') return `${booking.id} ถูกยกเลิกแล้ว เช็กอินไม่ได้`;
  const done = checkedSeats(booking);
  const newSeats = (seats ?? booking.seatNumbers).filter((s) => booking.seatNumbers.includes(s) && !done.includes(s));
  if (newSeats.length === 0) return `${booking.id} เช็กอินไปแล้ว`;
  // ถ้ามีผู้โดยสารขึ้นรถอย่างน้อย 1 คน จะถือว่า booking เช็กอินแล้วและผู้จองรีวิวเที่ยวรถได้
  await bookingsApi.update(booking.id, { status: 'checked-in', checkedInSeats: [...done, ...newSeats].sort((a, b) => a - b) });
  return null;
}

// เช็กอินผู้โดยสารหลายคน 
export async function checkInPassengers(keys: string[]) {
  const seatsByBooking = new Map<string, number[]>();
  for (const key of keys) {
    const [id, seat] = key.split(':');
    seatsByBooking.set(id, [...(seatsByBooking.get(id) ?? []), Number(seat)]);
  }
  let done = 0;
  let failedCount = 0;
  const reasons: string[] = [];
  for (const [id, seats] of seatsByBooking) {
    const error = await manualCheckIn(id, seats).catch(() => `${id}: เชื่อมต่อเซิร์ฟเวอร์ไม่ได้`);
    if (error) {
      failedCount += seats.length;
      reasons.push(error);
    } else {
      done += seats.length;
    }
  }
  return { done, failedCount, reasons };
}

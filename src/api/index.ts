import { createResource } from './client';
import type { AppData, Booking, Driver, Location, Trip } from '../types';
import { checkedSeats } from '../utils/passengers';

export const locationsApi = createResource<Location>('locations');
export const driversApi = createResource<Driver>('drivers');
export const tripsApi = createResource<Trip>('trips');
export const bookingsApi = createResource<Booking>('bookings');

// Most pages need all four lists to join trips with their related data
export async function loadAll(): Promise<AppData> {
  const [locations, drivers, trips, bookings] = await Promise.all([
    locationsApi.list(),
    driversApi.list(),
    tripsApi.list(),
    bookingsApi.list(),
  ]);
  return { locations, drivers, trips, bookings };
}

// Admin check-in from the booking list or the trip completion dialog.
// Checks in the given seats (default: every passenger not checked in yet).
// Also allowed after the trip is completed, to correct a missed check-in.
export async function manualCheckIn(bookingId: string, seats?: number[]): Promise<string | null> {
  const booking = await bookingsApi.get(bookingId);
  const trip = await tripsApi.get(booking.tripId);
  if (booking.status === 'cancelled' || trip.status === 'cancelled') return `${booking.id} ถูกยกเลิกแล้ว เช็กอินไม่ได้`;
  const done = checkedSeats(booking);
  const newSeats = (seats ?? booking.seatNumbers).filter((s) => booking.seatNumbers.includes(s) && !done.includes(s));
  if (newSeats.length === 0) return `${booking.id} เช็กอินไปแล้ว`;
  // The booking counts as "checked in" once any passenger boards, so the booker can review the trip
  await bookingsApi.update(booking.id, { status: 'checked-in', checkedInSeats: [...done, ...newSeats].sort((a, b) => a - b) });
  return null;
}

// Bulk check-in of single passengers. Keys look like "BK-1019:3" (booking id : seat number).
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

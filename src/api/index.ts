import { createResource } from './client';
import type { AppData, Booking, Driver, Location, Trip } from '../types';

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
// Also allowed after the trip is completed, to correct a missed check-in.
export async function manualCheckIn(bookingId: string): Promise<string | null> {
  const booking = await bookingsApi.get(bookingId);
  const trip = await tripsApi.get(booking.tripId);
  if (booking.status === 'checked-in') return `${booking.id} เช็กอินไปแล้ว`;
  if (booking.status === 'cancelled' || trip.status === 'cancelled') return `${booking.id} ถูกยกเลิกแล้ว เช็กอินไม่ได้`;
  await bookingsApi.update(booking.id, { status: 'checked-in' });
  return null;
}

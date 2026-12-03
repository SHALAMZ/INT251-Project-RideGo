import type { DropdownOption } from '../components/Dropdown';
import type { AppData, Booking, Location, Trip, TripView, VehicleType } from '../types';

export const DEFAULT_CAPACITY: Record<VehicleType, number> = { Bus: 40, Van: 13 };

export const VEHICLE_LABEL: Record<VehicleType, string> = { Bus: 'รถบัส', Van: 'รถตู้' };

// Seat numbers already taken on a trip (cancelled bookings free their seats)
export function bookedSeats(tripId: string, bookings: Booking[]) {
  return bookings
    .filter((b) => b.tripId === tripId && b.status !== 'cancelled')
    .flatMap((b) => b.seatNumbers);
}

export function driverStats(driverId: string, trips: Trip[], bookings: Booking[]) {
  const driverTrips = trips.filter((t) => t.driverId === driverId);
  const tripIds = driverTrips.map((t) => t.id);
  const reviews = bookings.filter((b) => tripIds.includes(b.tripId) && b.rating !== null);
  const total = reviews.reduce((sum, b) => sum + (b.rating ?? 0), 0);
  return {
    completedTrips: driverTrips.filter((t) => t.status === 'completed').length,
    averageRating: reviews.length ? total / reviews.length : 0,
    reviews,
  };
}

export function toTripView(trip: Trip, data: AppData): TripView {
  const findLocation = (id: string) =>
    data.locations.find((l) => l.id === id) ?? { id, province: '-', name: 'ไม่พบสถานี' };
  const taken = bookedSeats(trip.id, data.bookings);
  return {
    ...trip,
    origin: findLocation(trip.originId),
    destination: findLocation(trip.destinationId),
    driver: data.drivers.find((d) => d.id === trip.driverId) ?? { id: trip.driverId, name: 'ไม่ระบุ', photo: '' },
    driverRating: driverStats(trip.driverId, data.trips, data.bookings).averageRating,
    bookedSeats: taken,
    seatsLeft: trip.capacity - taken.length,
  };
}

// Scheduled trips that have not left yet, soonest first
export function upcomingTrips(data: AppData) {
  return data.trips
    .filter((t) => t.status === 'scheduled' && !hasDeparted(t))
    .map((t) => toTripView(t, data))
    .sort((a, b) => a.departureTime.localeCompare(b.departureTime));
}

export const hasDeparted = (trip: Trip) => new Date(trip.departureTime) < new Date();

export const canBook = (trip: TripView) => trip.status === 'scheduled' && trip.seatsLeft > 0 && !hasDeparted(trip);

export type SeatTone = 'green' | 'amber' | 'red' | 'gray';

// Availability label + color. Text is always shown so color is not the only signal.
export function seatStatus(seatsLeft: number, capacity: number): { tone: SeatTone; label: string } {
  const percent = (seatsLeft / capacity) * 100;
  if (seatsLeft <= 0) return { tone: 'gray', label: 'ที่นั่งเต็ม' };
  if (percent <= 20) return { tone: 'red', label: `ใกล้เต็มแล้ว · เหลือ ${seatsLeft} ที่` };
  if (percent <= 50) return { tone: 'amber', label: `เหลือเพียง ${seatsLeft} ที่นั่ง` };
  return { tone: 'green', label: `ที่นั่งว่าง ${seatsLeft} ที่` };
}

// Time-of-day filter ranges (24h clock)
const TIME_RANGES: Record<string, [number, number]> = {
  morning: [0, 12],
  afternoon: [12, 18],
  evening: [18, 24],
};

export function filterTrips(trips: TripView[], params: URLSearchParams) {
  const type = params.get('type');
  const from = params.get('from');
  const to = params.get('to');
  const date = params.get('date');
  const passengers = Number(params.get('passengers') ?? 1);
  const range = TIME_RANGES[params.get('time') ?? ''];

  return trips.filter((t) => {
    const hour = new Date(t.departureTime).getHours();
    return (
      (!type || t.vehicleType === type) &&
      (!from || t.originId === from) &&
      (!to || t.destinationId === to) &&
      (!date || t.departureTime.startsWith(date)) &&
      (!range || (hour >= range[0] && hour < range[1])) &&
      t.seatsLeft >= passengers
    );
  });
}

export const routeName = (t: TripView) => `${t.origin.province} → ${t.destination.province}`;

// Stations as dropdown options, grouped by province
export function locationOptions(locations: Location[]): DropdownOption[] {
  const provinces = [...new Set(locations.map((l) => l.province))];
  return provinces.flatMap((province) =>
    locations.filter((l) => l.province === province).map((l) => ({ value: l.id, label: l.name, group: province })),
  );
}

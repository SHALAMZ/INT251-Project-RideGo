import type { Booking, Trip } from '../types';
import { hasDeparted } from './trips';

// What the passenger and admin see. Combines the saved booking status with the trip status.
export type EffectiveStatus = 'confirmed' | 'checked-in' | 'traveling' | 'completed' | 'no-show' | 'cancelled';

export function bookingStatus(booking: Booking, trip: Trip): EffectiveStatus {
  if (booking.status === 'cancelled' || trip.status === 'cancelled') return 'cancelled';
  if (trip.status === 'completed') return booking.status === 'checked-in' ? 'completed' : 'no-show';
  if (booking.status === 'checked-in') return hasDeparted(trip) ? 'traveling' : 'checked-in';
  return 'confirmed';
}

// One review per booking, only for passengers who checked in and finished the trip
export const canReview = (booking: Booking, trip: Trip) =>
  bookingStatus(booking, trip) === 'completed' && booking.rating === null;

// The booking code is only needed for check-in, so show it before and during the trip
export const showCheckInCode = (booking: Booking, trip: Trip) =>
  ['confirmed', 'checked-in', 'traveling'].includes(bookingStatus(booking, trip));

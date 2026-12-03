import { useState } from 'react';
import type { Booking } from '../types';

// One passenger = one seat of a booking
export interface SeatPassenger {
  key: string; // "BK-1019:3" (booking id : seat), sent to the route action
  bookingId: string;
  seat: number;
  label: string;
  checkedIn: boolean;
}

// Seats already checked in. Older records have no checkedInSeats: then "checked-in" means every seat.
export function checkedSeats(booking: Booking): number[] {
  return booking.checkedInSeats ?? (booking.status === 'checked-in' ? booking.seatNumbers : []);
}

// Group bookings only store the booker's name, so the other passengers are numbered (names are not invented)
export function passengersOf(booking: Booking): SeatPassenger[] {
  const done = checkedSeats(booking);
  return booking.seatNumbers.map((seat, i) => ({
    key: `${booking.id}:${seat}`,
    bookingId: booking.id,
    seat,
    label: booking.seatNumbers.length === 1 ? booking.passengerName : `ผู้โดยสารคนที่ ${i + 1}`,
    checkedIn: done.includes(seat),
  }));
}

// Custom hook: checkbox selection of passengers who are not checked in yet
export function usePassengerSelection(passengers: SeatPassenger[]) {
  const [selected, setSelected] = useState<string[]>([]);
  const open = passengers.filter((p) => !p.checkedIn);
  // Passengers checked in meanwhile drop out of the selection by themselves
  const chosen = open.filter((p) => selected.includes(p.key));
  const allSelected = open.length > 0 && chosen.length === open.length;

  function toggle(key: string) {
    setSelected(selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key]);
  }

  return {
    chosen,
    openCount: open.length,
    allSelected,
    someSelected: chosen.length > 0 && !allSelected,
    isSelected: (key: string) => selected.includes(key),
    toggle,
    toggleAll: () => setSelected(allSelected ? [] : open.map((p) => p.key)),
  };
}

export type PassengerSelection = ReturnType<typeof usePassengerSelection>;

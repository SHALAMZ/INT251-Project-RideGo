import { useState } from "react";
import type { Booking } from "../types";

export interface SeatPassenger {
  key: string;
  bookingId: string;
  seat: number;
  label: string;
  checkedIn: boolean;
}

// ดึงหมายเลขที่นั่งที่ Check-in แล้ว
export function checkedSeats(booking: Booking): number[] {
  return (
    booking.checkedInSeats ??
    (booking.status === "checked-in" ? booking.seatNumbers : [])
  );
}

// แยก Booking ออกเป็นรายชื่อผู้โดยสารแต่ละคน
export function passengersOf(booking: Booking): SeatPassenger[] {
  const done = checkedSeats(booking);
  return booking.seatNumbers.map((seat, i) => ({
    key: `${booking.id}:${seat}`,
    bookingId: booking.id,
    seat,
    label:
      booking.seatNumbers.length === 1
        ? booking.passengerName
        : `ผู้โดยสารคนที่ ${i + 1}`,
    checkedIn: done.includes(seat),
  }));
}

// จัดการการเลือกผู้โดยสารสำหรับ Check-in
export function usePassengerSelection(passengers: SeatPassenger[]) {
  const [selected, setSelected] = useState<string[]>([]);
  const open = passengers.filter((p) => !p.checkedIn);

  // เลือกเฉพาะคนที่ยังไม่ได้ Check-in
  const chosen = open.filter((p) => selected.includes(p.key));
  const allSelected = open.length > 0 && chosen.length === open.length;

  // เลือกหรือยกเลิกการเลือกผู้โดยสาร
  function toggle(key: string) {
    setSelected(
      selected.includes(key)
        ? selected.filter((k) => k !== key)
        : [...selected, key],
    );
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

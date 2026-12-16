import type { Booking, Trip } from "../types";
import { hasDeparted } from "./trips";

export type EffectiveStatus =
  | "confirmed"
  | "checked-in"
  | "traveling"
  | "completed"
  | "no-show"
  | "cancelled";

// ตรวจสอบสถานะ Booking จากสถานะการจองและสถานะเที่ยวรถ
export function bookingStatus(booking: Booking, trip: Trip): EffectiveStatus {
  if (booking.status === "cancelled" || trip.status === "cancelled")
    return "cancelled";
  if (trip.status === "completed")
    return booking.status === "checked-in" ? "completed" : "no-show";
  if (booking.status === "checked-in")
    return hasDeparted(trip) ? "traveling" : "checked-in";
  return "confirmed";
}

// เช็กว่าผู้โดยสารสามารถรีวิวเที่ยวรถได้หรือไม่
export const canReview = (booking: Booking, trip: Trip) =>
  bookingStatus(booking, trip) === "completed" && booking.rating === null;

// เช็กว่าควรแสดงรหัส Booking สำหรับ Check-in หรือไม่
export const showCheckInCode = (booking: Booking, trip: Trip) =>
  ["confirmed", "checked-in", "traveling"].includes(
    bookingStatus(booking, trip),
  );

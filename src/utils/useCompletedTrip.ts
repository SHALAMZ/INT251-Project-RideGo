import { useEffect, useState } from "react";
import { bookingsApi, tripsApi } from "../api";
import type { Booking } from "../types";
import { canReview } from "./bookingStatus";

const SEEN_KEY = "ridego-completion-seen";

// ดึงรายการ booking ที่เคยแสดงไปแล้ว
function loadSeen(): string[] {
  return JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]") as string[];
}

// เช็ก booking ที่เดินทางเสร็จแล้วและยังไม่ได้รีวิว
export function useCompletedTrip(phone: string | undefined) {
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!phone) return;

    async function check() {
      try {
        const [bookings, trips] = await Promise.all([
          bookingsApi.list(),
          tripsApi.list(),
        ]);
        const seen = loadSeen();
        // หา booking ที่สามารถรีวิวได้และยังไม่เคยแสดง
        const found = bookings.find((b) => {
          const trip = trips.find((t) => t.id === b.tripId);
          return (
            b.phone === phone &&
            !seen.includes(b.id) &&
            trip !== undefined &&
            canReview(b, trip)
          );
        });
        setBooking(found ?? null);
      } catch {}
    }

    void check();
    // เช็กสถานะทุก 5 วินาที
    const timer = setInterval(check, 5000);
    return () => clearInterval(timer);
  }, [phone]);

  // บันทึกว่า booking นี้แสดงไปแล้ว
  function markSeen() {
    if (!booking) return;
    localStorage.setItem(SEEN_KEY, JSON.stringify([...loadSeen(), booking.id]));
    setBooking(null);
  }

  return { booking, markSeen };
}

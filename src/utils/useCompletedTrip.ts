import { useEffect, useState } from 'react';
import { bookingsApi, tripsApi } from '../api';
import type { Booking } from '../types';
import { canReview } from './bookingStatus';

const SEEN_KEY = 'ridego-completion-seen';

function loadSeen(): string[] {
  return JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as string[];
}

// Custom hook: checks now and every few seconds for a completed, not yet reviewed booking
export function useCompletedTrip(phone: string | undefined) {
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!phone) return;

    async function check() {
      try {
        const [bookings, trips] = await Promise.all([bookingsApi.list(), tripsApi.list()]);
        const seen = loadSeen();
        // Any reviewable booking counts, even if the trip finished while the site was closed
        const found = bookings.find((b) => {
          const trip = trips.find((t) => t.id === b.tripId);
          return b.phone === phone && !seen.includes(b.id) && trip !== undefined && canReview(b, trip);
        });
        setBooking(found ?? null);
      } catch {
        // Server not reachable: just try again on the next tick
      }
    }

    void check();
    const timer = setInterval(check, 5000);
    return () => clearInterval(timer); // stop polling when the phone changes or the page closes
  }, [phone]);

  // Remember the booking so the modal appears only once
  function markSeen() {
    if (!booking) return;
    localStorage.setItem(SEEN_KEY, JSON.stringify([...loadSeen(), booking.id]));
    setBooking(null);
  }

  return { booking, markSeen };
}

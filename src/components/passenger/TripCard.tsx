import { Link } from 'react-router';
import { Star } from 'lucide-react';
import type { TripView } from '../../types';
import { formatDate, formatTHB } from '../../utils/format';
import { canBook, VEHICLE_LABEL } from '../../utils/trips';
import { buttonClass } from '../Button';
import Card from '../Card';
import SeatBadge from '../SeatBadge';
import RouteTimeline from './RouteTimeline';
import VehicleBadge from '../VehicleBadge';

interface TripCardProps {
  trip: TripView;
  passengers?: number; // ส่งต่อจำนวนผู้โดยสารไปยังหน้าจอง
}

export default function TripCard({ trip, passengers }: TripCardProps) {
  const link = `/trips/${trip.id}${passengers ? `?passengers=${passengers}` : ''}`;
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <VehicleBadge type={trip.vehicleType} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{VEHICLE_LABEL[trip.vehicleType]}</p>
          <p className="flex items-center gap-1 text-sm text-slate-500">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {trip.driverRating ? trip.driverRating.toFixed(1) : 'ยังไม่มีคะแนน'} · {trip.driver.name}
          </p>
        </div>
        <p className="text-xl font-bold text-blue-600">{formatTHB(trip.price)}</p>
      </div>

      <RouteTimeline trip={trip} />

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col text-sm">
          <span className="text-slate-500">{formatDate(trip.departureTime)}</span>
          <SeatBadge seatsLeft={trip.seatsLeft} capacity={trip.capacity} />
        </div>
        {canBook(trip) ? (
          <Link to={link} className={`${buttonClass()} w-full sm:w-auto`}>จองตั๋ว</Link>
        ) : (
          <button disabled className={`${buttonClass('outline')} w-full sm:w-auto`}>
            {trip.seatsLeft <= 0 ? 'ที่นั่งเต็ม' : 'ปิดการจอง'}
          </button>
        )}
      </div>
    </Card>
  );
}

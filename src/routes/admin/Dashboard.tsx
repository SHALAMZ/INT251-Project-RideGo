import { Link, useLoaderData } from 'react-router';
import { Bus, Plus, Ticket, UserCheck } from 'lucide-react';
import { loadAll } from '../../api';
import { buttonClass } from '../../components/Button';
import Card from '../../components/Card';
import SeatBadge from '../../components/SeatBadge';
import StatCard from '../../components/admin/StatCard';
import { formatDate, formatTime } from '../../utils/format';
import { checkedSeats } from '../../utils/passengers';
import { routeName, upcomingTrips, VEHICLE_LABEL } from '../../utils/trips';

export async function dashboardLoader() {
  const data = await loadAll();
  const checkedIn = data.bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + checkedSeats(b).length, 0);
  return {
    totalTrips: data.trips.length,
    totalBookings: data.bookings.filter((b) => b.status !== 'cancelled').length,
    checkedIn,
    upcoming: upcomingTrips(data).slice(0, 5),
  };
}

export default function Dashboard() {
  const { totalTrips, totalBookings, checkedIn, upcoming } = useLoaderData<typeof dashboardLoader>();
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold sm:text-2xl">แดชบอร์ด</h1>
        <Link to="/admin/trips/new" className={buttonClass('primary', true)}><Plus className="size-4" /> เพิ่มเที่ยวรถ</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Bus} label="เที่ยวรถทั้งหมด" value={totalTrips} />
        <StatCard icon={Ticket} label="การจองทั้งหมด" value={totalBookings} />
        <StatCard icon={UserCheck} label="ผู้โดยสารเช็กอินแล้ว" value={checkedIn} />
      </div>
      <Card className="overflow-hidden p-0!">
        <h2 className="px-4 py-3 font-semibold">เที่ยวรถที่กำลังจะออก</h2>
        <div className="overflow-x-auto">
          <table className="table-cards w-full">
            <thead><tr><th>เส้นทาง</th><th>ออกเดินทาง</th><th>ประเภท</th><th>ที่นั่ง</th></tr></thead>
            <tbody>
              {upcoming.map((t) => (
                <tr key={t.id}>
                  <td className="font-semibold lg:whitespace-nowrap">{routeName(t)}</td>
                  <td data-label="ออกเดินทาง" className="lg:whitespace-nowrap">{formatDate(t.departureTime)} {formatTime(t.departureTime)}</td>
                  <td data-label="ประเภท">{VEHICLE_LABEL[t.vehicleType]}</td>
                  <td data-label="ที่นั่ง" className="lg:whitespace-nowrap"><SeatBadge seatsLeft={t.seatsLeft} capacity={t.capacity} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

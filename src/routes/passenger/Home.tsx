import { Link, useLoaderData } from "react-router";
import { ChevronRight, MapPin } from "lucide-react";
import { loadAll } from "../../api";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import SearchForm from "../../components/passenger/SearchForm";
import TripCard from "../../components/passenger/TripCard";
import { formatTHB } from "../../utils/format";
import { upcomingTrips } from "../../utils/trips";

export async function homeLoader() {
  const data = await loadAll();
  const upcoming = upcomingTrips(data);

  // เรียงปลายทางตามจำนวนเที่ยวรถที่กำลังจะเดินทาง
  const destinations = data.locations
    .map((location) => {
      const trips = upcoming.filter((t) => t.destinationId === location.id);
      return {
        location,
        tripCount: trips.length,
        minPrice: Math.min(...trips.map((t) => t.price)),
      };
    })
    .filter((d) => d.tripCount > 0)
    .sort((a, b) => b.tripCount - a.tripCount)
    .slice(0, 6);

  return {
    locations: data.locations,
    destinations,
    recommended: upcoming.filter((t) => t.seatsLeft > 0).slice(0, 4),
  };
}

function SectionHeader({ title, link }: { title: string; link?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 className="text-lg font-bold sm:text-xl">{title}</h2>
      {link && (
        <Link
          to={link}
          className="flex items-center text-sm font-medium text-blue-600 hover:underline"
        >
          ดูทั้งหมด <ChevronRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const { locations, destinations, recommended } =
    useLoaderData<typeof homeLoader>();

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h1 className="text-xl font-bold sm:text-2xl">
          จองตั๋วรถบัสและรถตู้ทั่วไทย
        </h1>
        <p className="mt-1 mb-4 text-sm text-slate-500">
          เลือกเส้นทาง เลือกที่นั่ง และรับรหัสการจองสำหรับเช็กอินได้ทันที
        </p>
        <Card className="shadow-sm">
          <SearchForm locations={locations} />
        </Card>
      </section>

      <section>
        <SectionHeader title="ปลายทางยอดนิยม" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {destinations.map(({ location, tripCount, minPrice }) => (
            <Link
              key={location.id}
              to={`/trips?to=${location.id}`}
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300"
            >
              <MapPin className="mt-0.5 size-5 shrink-0 text-blue-600" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{location.province}</p>
                <p className="truncate text-xs text-slate-500">
                  {location.name}
                </p>
                <p className="mt-2 text-sm">
                  เริ่มต้น{" "}
                  <span className="font-semibold text-blue-600">
                    {formatTHB(minPrice)}
                  </span>
                  <span className="text-slate-400"> · {tripCount} เที่ยว</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title="เที่ยวรถแนะนำ" link="/trips" />
        {recommended.length === 0 ? (
          <EmptyState message="ยังไม่มีเที่ยวรถที่เปิดจองในขณะนี้" />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {recommended.map((t) => (
              <TripCard key={t.id} trip={t} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

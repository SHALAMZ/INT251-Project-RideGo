import { Link, useLoaderData, type LoaderFunctionArgs } from "react-router";
import { SearchX } from "lucide-react";
import { loadAll } from "../../api";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import SearchForm from "../../components/passenger/SearchForm";
import TripCard from "../../components/passenger/TripCard";
import { filterTrips, upcomingTrips } from "../../utils/trips";

// โหลดข้อมูลสถานีและเที่ยวรถ พร้อมกรองตามค่าที่ส่งมาจาก URL
export async function tripListLoader({ request }: LoaderFunctionArgs) {
  const params = new URL(request.url).searchParams;
  const data = await loadAll();
  return {
    locations: data.locations,
    trips: filterTrips(upcomingTrips(data), params),
    query: params.toString(),
  };
}

const VEHICLE_TABS = [
  { value: "", label: "ทั้งหมด" },
  { value: "Bus", label: "รถบัส" },
  { value: "Van", label: "รถตู้" },
];

export default function TripList() {
  const { locations, trips, query } = useLoaderData<typeof tripListLoader>();
  const params = new URLSearchParams(query);
  const currentType = params.get("type") ?? "";

  // เปลี่ยนประเภทรถโดยยังเก็บเงื่อนไขค้นหาเดิมไว้
  function tabLink(type: string) {
    const next = new URLSearchParams(query);
    if (type) next.set("type", type);
    else next.delete("type");
    return `/trips?${next.toString()}`;
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-bold sm:text-2xl">ค้นหาเที่ยวรถ</h1>
      <Card>
        <SearchForm key={query} locations={locations} params={params} />
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg bg-slate-200/60 p-1">
          {VEHICLE_TABS.map((tab) => (
            <Link
              key={tab.value}
              to={tabLink(tab.value)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium ${currentType === tab.value ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <span className="text-sm text-slate-500">พบ {trips.length} เที่ยว</span>
      </div>

      {trips.length === 0 ? (
        <Card>
          <EmptyState
            icon={SearchX}
            message="ไม่พบเที่ยวรถที่ตรงกับการค้นหา ลองเปลี่ยนวันที่หรือเส้นทาง"
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {trips.map((t) => (
            <TripCard
              key={t.id}
              trip={t}
              passengers={Number(params.get("passengers")) || undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

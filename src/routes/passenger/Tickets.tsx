import { useState, type FormEvent } from "react";
import { Link, useLoaderData, useSearchParams } from "react-router";
import {
  Armchair,
  CalendarDays,
  CircleCheck,
  Phone,
  Ticket,
  UserRound,
} from "lucide-react";
import { loadAll } from "../../api";
import Button, { buttonClass } from "../../components/Button";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import FormField from "../../components/FormField";
import StatusBadge from "../../components/StatusBadge";
import VehicleBadge from "../../components/VehicleBadge";
import { usePassenger } from "../../context/PassengerContext";
import {
  formatDate,
  formatSeats,
  formatTHB,
  formatTime,
} from "../../utils/format";
import { bookingStatus } from "../../utils/bookingStatus";
import { routeName, toTripView } from "../../utils/trips";

// โหลดรายการจองและเพิ่มข้อมูลเที่ยวรถที่เกี่ยวข้องเข้าไป
export async function ticketsLoader() {
  const data = await loadAll();
  const tickets = data.bookings.flatMap((b) => {
    const trip = data.trips.find((t) => t.id === b.tripId);
    return trip ? [{ ...b, trip: toTripView(trip, data) }] : [];
  });
  return { tickets };
}

// แบบฟอร์มให้ผู้โดยสารกรอกชื่อและเบอร์โทรเพื่อค้นหาตั๋ว
function FindTickets() {
  const { dispatch } = usePassenger();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !/^0\d{9}$/.test(phone)) {
      setError("กรุณากรอกชื่อและเบอร์โทร 10 หลัก");
      return;
    }
    dispatch({ type: "login", passenger: { name: name.trim(), phone } });
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <h1 className="text-lg font-bold">ค้นหาตั๋วของฉัน</h1>
      <p className="mt-1 mb-4 text-sm text-slate-500">
        กรอกเบอร์โทรที่ใช้ตอนจอง (ทดลองใช้: 0812345678)
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField label="ชื่อ" icon={UserRound}>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </FormField>
        <FormField label="เบอร์โทรศัพท์" icon={Phone} error={error}>
          <input
            className="input"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08xxxxxxxx"
          />
        </FormField>
        <Button type="submit">แสดงตั๋วของฉัน</Button>
      </form>
    </Card>
  );
}

export default function Tickets() {
  const { tickets } = useLoaderData<typeof ticketsLoader>();
  const { passenger } = usePassenger().state;
  const [searchParams] = useSearchParams();

  // ถ้ายังไม่มีข้อมูลผู้โดยสาร ให้กรอกข้อมูลเพื่อค้นหาตั๋วก่อน
  if (!passenger) return <FindTickets />;

  // เลือกเฉพาะตั๋วของเบอร์โทรนี้และเรียงตามวันเดินทางล่าสุด
  const myTickets = tickets
    .filter((t) => t.phone === passenger.phone)
    .sort((a, b) => b.trip.departureTime.localeCompare(a.trip.departureTime));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-3">
        <h1 className="text-xl font-bold sm:text-2xl">ตั๋วของฉัน</h1>
        <span className="text-sm text-slate-500">{passenger.phone}</span>
      </div>

      {searchParams.get("reviewed") && (
        <p className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
          <CircleCheck className="size-5" /> ขอบคุณสำหรับรีวิว!
          คะแนนของคุณถูกบันทึกเรียบร้อยแล้ว
        </p>
      )}

      {myTickets.length === 0 ? (
        <Card>
          <EmptyState icon={Ticket} message="คุณยังไม่มีการจอง">
            <Link to="/trips" className={buttonClass()}>
              ค้นหาเที่ยวรถ
            </Link>
          </EmptyState>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {myTickets.map((t) => (
            <Link
              key={t.id}
              to={`/tickets/${t.id}`}
              className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300"
            >
              <div className="flex items-center gap-3">
                <VehicleBadge type={t.trip.vehicleType} small />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{routeName(t.trip)}</p>
                  <p className="text-xs text-slate-500">{t.id}</p>
                </div>
                <StatusBadge status={bookingStatus(t, t.trip)} />
              </div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <CalendarDays className="size-4" />
                  {formatDate(t.trip.departureTime)}{" "}
                  {formatTime(t.trip.departureTime)}
                </span>
                <span className="flex items-center gap-1">
                  <Armchair className="size-4" />
                  ที่นั่ง {formatSeats(t.seatNumbers)}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatTHB(t.totalPrice)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

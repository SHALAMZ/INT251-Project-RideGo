import { useEffect, useState, type FormEvent } from "react";
import {
  Form,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
  useSearchParams,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import {
  Armchair,
  CalendarDays,
  Clock,
  Luggage,
  Phone,
  Ticket,
  UserRound,
  Users,
} from "lucide-react";
import { bookingsApi, loadAll, tripsApi } from "../../api";
import Button from "../../components/Button";
import Card from "../../components/Card";
import DriverProfile from "../../components/passenger/DriverProfile";
import Dropdown from "../../components/Dropdown";
import FormField from "../../components/FormField";
import SeatBadge from "../../components/SeatBadge";
import StatusBadge from "../../components/StatusBadge";
import RouteTimeline from "../../components/passenger/RouteTimeline";
import SeatPreview from "../../components/passenger/SeatPreview";
import VehicleBadge from "../../components/VehicleBadge";
import { usePassenger } from "../../context/PassengerContext";
import type { Booking } from "../../types";
import {
  formatDate,
  formatDuration,
  formatSeat,
  formatTHB,
  newId,
} from "../../utils/format";
import {
  bookedSeats,
  canBook,
  driverStats,
  hasDeparted,
  toTripView,
  VEHICLE_LABEL,
} from "../../utils/trips";

// โหลดข้อมูลเที่ยวรถและสถิติของคนขับ
export async function tripDetailLoader({ params }: LoaderFunctionArgs) {
  const data = await loadAll();
  const trip = data.trips.find((t) => t.id === params.id);
  if (!trip) throw new Response("ไม่พบเที่ยวรถนี้", { status: 404 });
  return {
    trip: toTripView(trip, data),
    stats: driverStats(trip.driverId, data.trips, data.bookings),
  };
}

// จัดการการจองตั๋วเมื่อผู้ใช้กดยืนยัน
export async function tripDetailAction({
  request,
  params,
}: ActionFunctionArgs) {
  const form = await request.formData();
  const seatNumbers = form.getAll("seat").map(Number);

  // เช็กที่นั่งจากข้อมูลล่าสุดอีกครั้งก่อนบันทึกการจอง
  const [trip, bookings] = await Promise.all([
    tripsApi.get(params.id ?? ""),
    bookingsApi.list(),
  ]);
  const taken = bookedSeats(trip.id, bookings);
  if (trip.status !== "scheduled" || hasDeparted(trip))
    return { error: "เที่ยวรถนี้ปิดการจองแล้ว" };
  if (
    seatNumbers.length === 0 ||
    new Set(seatNumbers).size !== seatNumbers.length
  )
    return { error: "กรุณาเลือกที่นั่งไม่ซ้ำกัน" };
  const unavailable = seatNumbers.find(
    (s) => taken.includes(s) || s < 1 || s > trip.capacity,
  );
  if (unavailable)
    return {
      error: `ที่นั่ง ${formatSeat(unavailable)} ถูกจองแล้ว กรุณาเลือกใหม่`,
    };

  // สร้างข้อมูล Booking ใหม่
  const booking: Booking = {
    id: newId("BK"),
    tripId: trip.id,
    passengerName: String(form.get("passengerName")).trim(),
    phone: String(form.get("phone")).trim(),
    seatNumbers,
    totalPrice: seatNumbers.length * trip.price,
    status: "confirmed",
    rating: null,
    review: "",
  };

  await bookingsApi.create(booking);
  return redirect(`/tickets/${booking.id}`);
}

type Errors = { passengerName?: string; phone?: string; seats?: string };

export default function TripDetail() {
  const { trip, stats } = useLoaderData<typeof tripDetailLoader>();
  const actionData = useActionData<typeof tripDetailAction>();
  const isSubmitting = useNavigation().state === "submitting";
  const { state, dispatch } = usePassenger();
  const [searchParams] = useSearchParams();

  // หาที่นั่งที่ยังว่างทั้งหมด
  const freeSeats = Array.from(
    { length: trip.capacity },
    (_, i) => i + 1,
  ).filter((s) => !trip.bookedSeats.includes(s));
  const maxPassengers = Math.min(freeSeats.length, 10);
  const startCount = Math.min(
    Number(searchParams.get("passengers")) || 1,
    Math.max(maxPassengers, 1),
  );

  const [passengerName, setPassengerName] = useState(
    state.passenger?.name ?? "",
  );
  const [phone, setPhone] = useState(state.passenger?.phone ?? "");
  const [seats, setSeats] = useState<string[]>(Array(startCount).fill(""));
  const [errors, setErrors] = useState<Errors>({});

  // ถ้ามีคนจองที่นั่งที่เราเลือกไปแล้ว ให้ล้างที่นั่งนั้นออก
  const bookedKey = trip.bookedSeats.join(",");
  useEffect(() => {
    setSeats((current) =>
      current.map((s) => (trip.bookedSeats.includes(Number(s)) ? "" : s)),
    );
  }, [bookedKey]);

  // เปลี่ยนจำนวนผู้โดยสารตามที่เลือก
  function changeCount(count: number) {
    setSeats(Array.from({ length: count }, (_, i) => seats[i] ?? ""));
  }

  // เปลี่ยนที่นั่งของผู้โดยสารแต่ละคน
  function changeSeat(index: number, value: string) {
    setSeats(seats.map((s, i) => (i === index ? value : s)));
  }

  // ตรวจสอบข้อมูลก่อนส่งไปจอง
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    const newErrors: Errors = {};
    if (passengerName.trim().length < 2)
      newErrors.passengerName = "กรุณากรอกชื่อ-นามสกุล";
    if (!/^0\d{9}$/.test(phone))
      newErrors.phone = "เบอร์โทรต้องมี 10 หลักและขึ้นต้นด้วย 0";
    if (seats.some((s) => !s)) newErrors.seats = "กรุณาเลือกที่นั่งให้ครบทุกคน";
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) e.preventDefault();
    else
      dispatch({
        type: "login",
        passenger: { name: passengerName.trim(), phone },
      });
  }

  // ข้อมูลที่ใช้แสดงรายละเอียดเที่ยวรถ
  const info = [
    {
      icon: CalendarDays,
      label: "วันที่เดินทาง",
      value: formatDate(trip.departureTime),
    },
    {
      icon: Clock,
      label: "ระยะเวลา",
      value: formatDuration(trip.departureTime, trip.arrivalTime),
    },
    {
      icon: Users,
      label: "ที่นั่งว่าง",
      value: `${trip.seatsLeft} / ${trip.capacity} ที่`,
    },
    { icon: Luggage, label: "สัมภาระ", value: "1 ใบ ไม่เกิน 20 กก." },
  ];

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-5">
        <Card>
          <div className="flex items-start gap-3">
            <VehicleBadge type={trip.vehicleType} />
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-bold sm:text-xl">
                {trip.origin.province} → {trip.destination.province}
              </h1>
              <p className="text-sm text-slate-500">
                {VEHICLE_LABEL[trip.vehicleType]} · {trip.capacity} ที่นั่ง
              </p>
            </div>
            <StatusBadge status={trip.status} />
          </div>

          <div className="my-6">
            <RouteTimeline trip={trip} />
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
            {info.map(({ icon: Icon, label, value }) => (
              <div key={label}>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Icon className="size-4" />
                  {label}
                </p>
                <p className="mt-0.5 text-sm font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </Card>
        <DriverProfile driver={trip.driver} {...stats} />
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">จองตั๋ว</h2>
          <SeatBadge seatsLeft={trip.seatsLeft} capacity={trip.capacity} />
        </div>
        {!canBook(trip) ? (
          <p className="rounded-lg bg-slate-100 p-3 text-sm text-slate-600">
            ไม่สามารถจองเที่ยวรถนี้ได้ (
            {trip.seatsLeft <= 0 ? "ที่นั่งเต็ม" : "ปิดการจองแล้ว"})
          </p>
        ) : (
          <Form
            method="post"
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
            noValidate
          >
            <FormField
              label="ชื่อ-นามสกุลผู้จอง"
              icon={UserRound}
              error={errors.passengerName}
            >
              <input
                name="passengerName"
                className="input"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
              />
            </FormField>
            <FormField label="เบอร์โทรศัพท์" icon={Phone} error={errors.phone}>
              <input
                name="phone"
                className="input"
                inputMode="tel"
                placeholder="08xxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </FormField>
            <Dropdown
              label="จำนวนผู้โดยสาร"
              icon={Users}
              options={Array.from({ length: maxPassengers }, (_, i) => ({
                value: String(i + 1),
                label: `${i + 1} คน`,
              }))}
              value={String(seats.length)}
              onChange={(value) => changeCount(Number(value))}
            />

            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-slate-700">ผังที่นั่ง</p>
              <SeatPreview
                vehicleType={trip.vehicleType}
                capacity={trip.capacity}
                bookedSeats={trip.bookedSeats}
                selectedSeats={seats.filter(Boolean).map(Number)}
              />
            </div>

            {/* แสดง Dropdown เลือกที่นั่งแยกตามผู้โดยสารแต่ละคน */}
            <div className="flex flex-col gap-3">
              {seats.map((seat, index) => (
                <Dropdown
                  key={index}
                  name="seat"
                  grid
                  label={`ที่นั่งผู้โดยสารคนที่ ${index + 1}`}
                  icon={Armchair}
                  placeholder="เลือกที่นั่ง"
                  value={seat}
                  options={freeSeats
                    .filter(
                      (s) => s === Number(seat) || !seats.includes(String(s)),
                    )
                    .map((s) => ({ value: String(s), label: formatSeat(s) }))}
                  onChange={(value) => changeSeat(index, value)}
                />
              ))}
              {errors.seats && (
                <span className="text-xs text-red-600">{errors.seats}</span>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="text-sm text-slate-500">
                {formatTHB(trip.price)} × {seats.length} ที่นั่ง
              </span>
              <span className="text-xl font-bold text-blue-600">
                {formatTHB(seats.length * trip.price)}
              </span>
            </div>
            {actionData?.error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {actionData.error}
              </p>
            )}
            <Button type="submit" disabled={isSubmitting} className="w-full">
              <Ticket className="size-5" />{" "}
              {isSubmitting ? "กำลังจอง..." : "ยืนยันการจอง"}
            </Button>
          </Form>
        )}
      </Card>
    </div>
  );
}

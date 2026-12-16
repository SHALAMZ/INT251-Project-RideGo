import { useState, type FormEvent } from "react";
import {
  Form,
  Link,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";
import { ArrowLeft, Armchair, CalendarDays } from "lucide-react";
import { bookingsApi, loadAll, tripsApi } from "../../api";
import Button from "../../components/Button";
import Card from "../../components/Card";
import FormField from "../../components/FormField";
import RouteTimeline from "../../components/passenger/RouteTimeline";
import StarRating from "../../components/StarRating";
import { formatDate, formatSeats } from "../../utils/format";
import { canReview } from "../../utils/bookingStatus";
import { driverStats, toTripView } from "../../utils/trips";

// ข้อความที่แสดงตามคะแนนที่เลือก
const RATING_LABELS = ["", "ควรปรับปรุง", "พอใช้", "ดี", "ดีมาก", "ยอดเยี่ยม"];

// โหลดข้อมูล Booking และเที่ยวรถที่ต้องการรีวิว
export async function reviewLoader({ params }: LoaderFunctionArgs) {
  const [booking, data] = await Promise.all([
    bookingsApi.get(params.id ?? ""),
    loadAll(),
  ]);
  const trip = data.trips.find((t) => t.id === booking.tripId);
  if (!trip) throw new Response("ไม่พบเที่ยวรถของตั๋วนี้", { status: 404 });
  return {
    booking,
    trip: toTripView(trip, data),
    reviewCount: driverStats(trip.driverId, data.trips, data.bookings).reviews
      .length,
  };
}

// ตรวจสอบคะแนนและบันทึกรีวิว
export async function reviewAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData();
  const rating = Number(form.get("rating"));
  const booking = await bookingsApi.get(params.id ?? "");
  const trip = await tripsApi.get(booking.tripId);

  if (!canReview(booking, trip))
    return { error: "การจองนี้ให้คะแนนไม่ได้ หรือให้คะแนนไปแล้ว" };
  if (rating < 1 || rating > 5) return { error: "กรุณาให้คะแนน 1–5 ดาว" };

  await bookingsApi.update(booking.id, {
    rating,
    review: String(form.get("review")).trim(),
  });
  return redirect("/tickets?reviewed=1");
}

export default function Review() {
  const { booking, trip, reviewCount } = useLoaderData<typeof reviewLoader>();
  const actionData = useActionData<typeof reviewAction>();
  const isSubmitting = useNavigation().state === "submitting";
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [error, setError] = useState("");

  // เช็กว่าผู้ใช้เลือกคะแนนก่อนส่งรีวิวหรือยัง
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    if (rating < 1) {
      e.preventDefault();
      setError("กรุณาเลือกจำนวนดาว");
    }
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <Link
        to={`/tickets/${booking.id}`}
        className="flex items-center gap-1 text-sm text-blue-600"
      >
        <ArrowLeft className="size-4" /> กลับไปที่ตั๋ว
      </Link>

      <Card className="flex flex-col items-center text-center">
        {trip.driver.photo && (
          <img
            src={trip.driver.photo}
            alt={trip.driver.name}
            className="size-20 rounded-full object-cover ring-4 ring-blue-50"
          />
        )}
        <h1 className="mt-3 text-lg font-bold">{trip.driver.name}</h1>
        <p className="flex items-center gap-2 text-sm text-slate-500">
          <StarRating value={trip.driverRating} size={14} />
          {trip.driverRating ? trip.driverRating.toFixed(1) : "-"} (
          {reviewCount} รีวิว)
        </p>
      </Card>

      <Card className="flex flex-col gap-4">
        <RouteTimeline trip={trip} />
        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-sm text-slate-600">
          <span className="flex items-center gap-1">
            <CalendarDays className="size-4" />
            {formatDate(trip.departureTime)}
          </span>
          <span className="flex items-center gap-1">
            <Armchair className="size-4" />
            ที่นั่ง {formatSeats(booking.seatNumbers)}
          </span>
          <span>{booking.id}</span>
        </div>
      </Card>

      <Card>
        {!canReview(booking, trip) ? (
          <p className="text-sm text-slate-600">
            {booking.rating !== null
              ? "คุณให้คะแนนการเดินทางนี้ไปแล้ว ขอบคุณค่ะ"
              : "ให้คะแนนได้หลังจากเช็กอินและเดินทางเสร็จสิ้นเท่านั้น"}
          </p>
        ) : (
          <Form
            method="post"
            onSubmit={handleSubmit}
            className="flex flex-col items-center gap-4 text-center"
          >
            <h2 className="font-semibold">
              การเดินทางครั้งนี้เป็นอย่างไรบ้าง?
            </h2>
            <StarRating
              value={rating}
              onChange={(value) => {
                setRating(value);
                setError("");
              }}
              size={36}
            />
            <p className="h-5 text-sm font-medium text-amber-600">
              {RATING_LABELS[rating]}
            </p>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <input type="hidden" name="rating" value={rating} />
            <div className="w-full text-left">
              <FormField label="ความคิดเห็นเพิ่มเติม (ไม่บังคับ)">
                <textarea
                  name="review"
                  rows={4}
                  maxLength={300}
                  className="input h-auto py-2.5"
                  placeholder="เล่าประสบการณ์การเดินทางของคุณ"
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                />
              </FormField>
            </div>
            {actionData?.error && (
              <p className="w-full rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {actionData.error}
              </p>
            )}
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? "กำลังส่ง..." : "ส่งรีวิว"}
            </Button>
          </Form>
        )}
      </Card>
    </div>
  );
}

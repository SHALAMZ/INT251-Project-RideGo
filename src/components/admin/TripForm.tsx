import { useState, type ChangeEvent, type FormEvent } from "react";
import { Form, useNavigation } from "react-router";
import { Bus, CircleDot, MapPin, Navigation, UserRound } from "lucide-react";
import type { Driver, Location, Trip, VehicleType } from "../../types";
import { DEFAULT_CAPACITY, locationOptions } from "../../utils/trips";

import Button from "../Button";
import Card from "../Card";
import Dropdown from "../Dropdown";
import FormField from "../FormField";

// เก็บค่าทุกช่องเป็น string ระหว่างแก้ไขฟอร์ม
type TripFields = { [K in keyof Omit<Trip, "id">]: string };
type Errors = Partial<Record<keyof TripFields, string>>;

const VEHICLE_OPTIONS = [
  { value: "Van", label: "รถตู้ (13 ที่นั่ง)" },
  { value: "Bus", label: "รถบัส (40 ที่นั่ง)" },
];
const STATUS_OPTIONS = [
  { value: "scheduled", label: "เปิดจอง" },
  { value: "completed", label: "เดินทางเสร็จสิ้น" },
  { value: "cancelled", label: "ยกเลิก" },
];

interface TripFormProps {
  trip?: Trip; // มีค่าเมื่อแก้ไขเที่ยวรถ และไม่มีค่าเมื่อเพิ่มเที่ยวรถใหม่
  locations: Location[];
  drivers: Driver[];
}

function validate(v: TripFields): Errors {
  const errors: Errors = {};
  if (!v.originId) errors.originId = "กรุณาเลือกต้นทาง";
  if (!v.destinationId) errors.destinationId = "กรุณาเลือกปลายทาง";
  if (v.originId && v.originId === v.destinationId)
    errors.destinationId = "ปลายทางต้องไม่ซ้ำกับต้นทาง";
  if (!v.driverId) errors.driverId = "กรุณาเลือกคนขับ";
  if (!v.departureTime) errors.departureTime = "กรุณาระบุเวลาออกเดินทาง";
  if (!v.arrivalTime || v.arrivalTime <= v.departureTime)
    errors.arrivalTime = "เวลาถึงต้องหลังเวลาออกเดินทาง";
  if (!(Number(v.price) > 0)) errors.price = "ราคาต้องมากกว่า 0 บาท";
  if (!(Number(v.capacity) >= 1 && Number(v.capacity) <= 60))
    errors.capacity = "จำนวนที่นั่งต้องอยู่ระหว่าง 1–60";
  return errors;
}

export default function TripForm({ trip, locations, drivers }: TripFormProps) {
  const [values, setValues] = useState<TripFields>({
    originId: trip?.originId ?? "",
    destinationId: trip?.destinationId ?? "",
    driverId: trip?.driverId ?? "",
    vehicleType: trip?.vehicleType ?? "Van",
    departureTime: trip?.departureTime ?? "",
    arrivalTime: trip?.arrivalTime ?? "",
    price: String(trip?.price ?? ""),
    capacity: String(trip?.capacity ?? 13),
    status: trip?.status ?? "scheduled",
  });
  const [errors, setErrors] = useState<Errors>({});
  const isSaving = useNavigation().state === "submitting";

  function setField(name: keyof TripFields, value: string) {
    // เมื่อเปลี่ยนประเภทรถ จะตั้งจำนวนที่นั่งเริ่มต้นให้ด้วย (รถบัส 40 ที่ รถตู้ 13 ที่)
    if (name === "vehicleType") {
      setValues({
        ...values,
        vehicleType: value,
        capacity: String(DEFAULT_CAPACITY[value as VehicleType]),
      });
    } else {
      setValues({ ...values, [name]: value });
    }
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setField(e.target.name as keyof TripFields, e.target.value);
  }

  // ไม่ส่งฟอร์มถ้าข้อมูลไม่ถูกต้อง
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    const newErrors = validate(values);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) e.preventDefault();
  }

  const stations = locationOptions(locations);
  const driverOptions = drivers.map((d) => ({ value: d.id, label: d.name }));

  return (
    <Card>
      <Form
        method="post"
        onSubmit={handleSubmit}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        noValidate
      >
        <Dropdown
          name="originId"
          label="ต้นทาง"
          icon={MapPin}
          searchable
          placeholder="เลือกต้นทาง"
          options={stations}
          value={values.originId}
          onChange={(v) => setField("originId", v)}
          error={errors.originId}
        />
        <Dropdown
          name="destinationId"
          label="ปลายทาง"
          icon={Navigation}
          searchable
          placeholder="เลือกปลายทาง"
          options={stations}
          value={values.destinationId}
          onChange={(v) => setField("destinationId", v)}
          error={errors.destinationId}
        />
        <Dropdown
          name="driverId"
          label="คนขับ"
          icon={UserRound}
          placeholder="เลือกคนขับ"
          options={driverOptions}
          value={values.driverId}
          onChange={(v) => setField("driverId", v)}
          error={errors.driverId}
        />
        <Dropdown
          name="vehicleType"
          label="ประเภทรถ"
          icon={Bus}
          options={VEHICLE_OPTIONS}
          value={values.vehicleType}
          onChange={(v) => setField("vehicleType", v)}
        />
        <FormField label="เวลาออกเดินทาง" error={errors.departureTime}>
          <input
            className="input"
            type="datetime-local"
            name="departureTime"
            value={values.departureTime}
            onChange={handleChange}
          />
        </FormField>
        <FormField label="เวลาถึง" error={errors.arrivalTime}>
          <input
            className="input"
            type="datetime-local"
            name="arrivalTime"
            value={values.arrivalTime}
            onChange={handleChange}
          />
        </FormField>
        <FormField label="ราคาต่อที่นั่ง (บาท)" error={errors.price}>
          <input
            className="input"
            type="number"
            name="price"
            value={values.price}
            onChange={handleChange}
          />
        </FormField>
        <FormField label="จำนวนที่นั่ง" error={errors.capacity}>
          <input
            className="input"
            type="number"
            name="capacity"
            value={values.capacity}
            onChange={handleChange}
          />
        </FormField>
        <Dropdown
          name="status"
          label="สถานะ"
          icon={CircleDot}
          options={STATUS_OPTIONS}
          value={values.status}
          onChange={(v) => setField("status", v)}
        />
        <div className="sm:col-span-2 lg:col-span-3">
          <Button type="submit" disabled={isSaving}>
            {isSaving
              ? "กำลังบันทึก..."
              : trip
                ? "บันทึกการแก้ไข"
                : "เพิ่มเที่ยวรถ"}
          </Button>
        </div>
      </Form>
    </Card>
  );
}

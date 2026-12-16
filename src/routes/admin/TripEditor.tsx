import { Link, redirect, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { driversApi, locationsApi, tripsApi } from '../../api';
import TripForm from '../../components/admin/TripForm';
import type { Trip, TripStatus, VehicleType } from '../../types';
import { newId } from '../../utils/format';
import { ArrowLeft } from 'lucide-react';

// ใช้ร่วมกันทั้งหน้าเพิ่มเที่ยวรถและหน้าแก้ไขเที่ยวรถ
export async function tripEditorLoader({ params }: LoaderFunctionArgs) {
  const [locations, drivers, trip] = await Promise.all([
    locationsApi.list(),
    driversApi.list(),
    params.id ? tripsApi.get(params.id) : undefined,
  ]);
  return { locations, drivers, trip };
}

// รับข้อมูลจากฟอร์มเพื่อเพิ่มหรือแก้ไขเที่ยวรถ
export async function tripEditorAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData();
  const trip: Trip = {
    id: params.id ?? newId('trip'),
    originId: String(form.get('originId')),
    destinationId: String(form.get('destinationId')),
    driverId: String(form.get('driverId')),
    vehicleType: form.get('vehicleType') as VehicleType,
    departureTime: String(form.get('departureTime')),
    arrivalTime: String(form.get('arrivalTime')),
    price: Number(form.get('price')),
    capacity: Number(form.get('capacity')),
    status: form.get('status') as TripStatus,
  };

  if (params.id) await tripsApi.update(params.id, trip);
  else await tripsApi.create(trip);

  return redirect('/admin/trips');
}

export default function TripEditor() {
  const { locations, drivers, trip } = useLoaderData<typeof tripEditorLoader>();

  return (
    <>
      <Link to="/admin/trips" className="flex items-center gap-1 text-sm text-blue-600"><ArrowLeft className="size-4" /> กลับไปหน้าเที่ยวรถ</Link>
      <h1 className="my-4 text-xl font-bold sm:text-2xl">{trip ? 'แก้ไขเที่ยวรถ' : 'เพิ่มเที่ยวรถใหม่'}</h1>
      <TripForm key={trip?.id ?? 'new'} trip={trip} locations={locations} drivers={drivers} />
    </>
  );
}
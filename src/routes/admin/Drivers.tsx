import { useState, type FormEvent } from 'react';
import { Form, useActionData, useLoaderData, type ActionFunctionArgs } from 'react-router';
import { ImageIcon, Pencil, Trash2, UserRound } from 'lucide-react';
import { driversApi, loadAll } from '../../api';
import Button from '../../components/Button';
import Card from '../../components/Card';
import ConfirmButton from '../../components/admin/ConfirmButton';
import FormField from '../../components/FormField';
import Toast from '../../components/admin/Toast';
import StarRating from '../../components/StarRating';
import type { Driver, Notice } from '../../types';
import { newId } from '../../utils/format';
import { driverStats } from '../../utils/trips';

// โหลดข้อมูลคนขับ พร้อมคำนวณคะแนนรีวิวและเที่ยวที่สำเร็จ
export async function driversLoader() {
  const data = await loadAll();
  return {
    drivers: data.drivers.map((d) => ({
      ...d,
      ...driverStats(d.id, data.trips, data.bookings)
    }))
  };
}

// จัดการการเพิ่ม แก้ไข และลบข้อมูลคนขับ
export async function driversAction({ request }: ActionFunctionArgs): Promise<Notice> {
  const form = await request.formData();
  const id = String(form.get('id'));

  // ตรวจสอบก่อนลบว่าคนขับยังมีเที่ยวรถอยู่หรือไม่
  if (form.get('intent') === 'delete') {
    const { trips } = await loadAll();

    if (trips.some((t) => t.driverId === id)) {
      return { ok: false, message: 'ลบไม่ได้ เพราะคนขับนี้มีเที่ยวรถอยู่' };
    }

    await driversApi.remove(id);
    return { ok: true, message: 'ลบเรียบร้อยแล้ว' };
  }

  const driver = {
    name: String(form.get('name')).trim(),
    photo: String(form.get('photo')).trim()
  };

  // มี ID คือแก้ไขข้อมูลเดิม ถ้าไม่มี ID คือเพิ่มคนขับใหม่
  if (id) await driversApi.update(id, driver);
  else await driversApi.create({ id: newId('drv'), ...driver });

  return { ok: true, message: 'บันทึกข้อมูลคนขับแล้ว' };
}

const empty: Driver = { id: '', name: '', photo: '' };

export default function Drivers() {
  const { drivers } = useLoaderData<typeof driversLoader>();
  const notice = useActionData<typeof driversAction>();
  const [values, setValues] = useState<Driver>(empty);
  const [error, setError] = useState('');

  // ตรวจสอบชื่อและลิงก์รูปภาพก่อนส่งฟอร์ม
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    if (values.name.trim().length < 2 || !values.photo.startsWith('http')) {
      e.preventDefault();
      setError('กรุณากรอกชื่อ และลิงก์รูปที่ขึ้นต้นด้วย http');
      return;
    }

    setError('');
    setValues(empty);
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-bold sm:text-2xl">จัดการคนขับ</h1>

      {/* ฟอร์มเพิ่มและแก้ไขข้อมูลคนขับ */}
      <Card>
        <Form method="post" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <input type="hidden" name="id" value={values.id} />

          <FormField label="ชื่อ-นามสกุล" icon={UserRound} error={error}>
            <input
              name="name"
              className="input"
              value={values.name}
              onChange={(e) => setValues({ ...values, name: e.target.value })}
            />
          </FormField>

          <FormField label="ลิงก์รูปภาพ" icon={ImageIcon}>
            <input
              name="photo"
              className="input"
              value={values.photo}
              placeholder="https://..."
              onChange={(e) => setValues({ ...values, photo: e.target.value })}
            />
          </FormField>

          <div className="flex gap-2">
            <Button type="submit" name="intent" value="save" className="flex-1">
              {values.id ? 'บันทึก' : 'เพิ่มคนขับ'}
            </Button>
            {values.id && (
              <Button type="button" variant="outline" onClick={() => setValues(empty)}>
                ยกเลิก
              </Button>
            )}
          </div>
        </Form>
      </Card>

      <Toast notice={notice} />

      {/* ตารางแสดงข้อมูลคนขับ */}
      <Card className="overflow-hidden p-0!">
        <div className="overflow-x-auto">
          <table className="table-cards w-full">
            <thead>
              <tr><th>คนขับ</th><th>คะแนน</th><th>เที่ยวที่สำเร็จ</th><th>จัดการ</th></tr>
            </thead>
            <tbody>
              {drivers.map((d) => (
                <tr key={d.id}>
                  <td>
                    <div className="flex items-center gap-3 font-semibold lg:whitespace-nowrap">
                      <img src={d.photo} alt="" className="size-9 rounded-full object-cover" />
                      {d.name}
                    </div>
                  </td>
                  <td data-label="คะแนน" className="lg:whitespace-nowrap">
                    <StarRating value={d.averageRating} size={14} />
                    <span className="text-slate-500">({d.reviews.length})</span>
                  </td>
                  <td data-label="เที่ยวที่สำเร็จ">{d.completedTrips}</td>
                  <td data-label="จัดการ">
                    <div className="flex gap-1">
                      {/* เลือกคนขับเพื่อนำข้อมูลมาแสดงในฟอร์มแก้ไข */}
                      <Button
                        type="button"
                        small
                        variant="outline"
                        aria-label="แก้ไข"
                        onClick={() => setValues({ id: d.id, name: d.name, photo: d.photo })}
                      >
                        <Pencil className="size-4" />
                      </Button>

                      {/* แสดงหน้าต่างยืนยันก่อนลบคนขับ */}
                      <ConfirmButton
                        intent="delete"
                        id={d.id}
                        variant="danger"
                        ariaLabel="ลบ"
                        icon={Trash2}
                        danger
                        confirmLabel="ลบ"
                        title="ลบคนขับนี้?"
                        description={`${d.name} จะถูกลบออกจากระบบ`}
                      >
                        <Trash2 className="size-4" />
                      </ConfirmButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
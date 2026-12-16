import { useState, type FormEvent } from 'react';
import { Form, useActionData, useLoaderData, type ActionFunctionArgs } from 'react-router';
import { MapPin, Pencil, Trash2 } from 'lucide-react';
import { locationsApi, tripsApi } from '../../api';
import Button from '../../components/Button';
import Card from '../../components/Card';
import ConfirmButton from '../../components/admin/ConfirmButton';
import FormField from '../../components/FormField';
import Toast from '../../components/admin/Toast';
import type { Location, Notice } from '../../types';
import { newId } from '../../utils/format';

// โหลดรายการสถานีทั้งหมด
export async function locationsLoader() {
  return { locations: await locationsApi.list() };
}

// จัดการการเพิ่ม แก้ไข และลบสถานี
export async function locationsAction({ request }: ActionFunctionArgs): Promise<Notice> {
  const form = await request.formData();
  const id = String(form.get('id'));

  // ถ้าเป็นการลบ ให้ตรวจสอบก่อนว่าสถานีถูกใช้ในเที่ยวรถหรือไม่
  if (form.get('intent') === 'delete') {
    const trips = await tripsApi.list();
    if (trips.some((t) => t.originId === id || t.destinationId === id)) {
      return { ok: false, message: 'ลบไม่ได้ เพราะสถานีนี้ถูกใช้ในเที่ยวรถอยู่' };
    }
    await locationsApi.remove(id);
    return { ok: true, message: 'ลบเรียบร้อยแล้ว' };
  }

  const location = { province: String(form.get('province')).trim(), name: String(form.get('name')).trim() };

  // มี ID คือแก้ไขสถานีเดิม ถ้าไม่มี ID คือเพิ่มสถานีใหม่
  if (id) await locationsApi.update(id, location);
  else await locationsApi.create({ id: newId('loc'), ...location });

  return { ok: true, message: 'บันทึกข้อมูลสถานีแล้ว' };
}

const empty = { id: '', province: '', name: '' };

export default function Locations() {
  const { locations } = useLoaderData<typeof locationsLoader>();
  const notice = useActionData<typeof locationsAction>();
  const [values, setValues] = useState<Location>(empty);
  const [error, setError] = useState('');

  // ตรวจสอบข้อมูลก่อนส่งฟอร์ม
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    if (!values.province.trim() || !values.name.trim()) {
      e.preventDefault();
      setError('กรุณากรอกจังหวัดและชื่อสถานี');
      return;
    }
    setError('');
    setValues(empty);
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-bold sm:text-2xl">จัดการสถานี</h1>

      {/* ฟอร์มเพิ่มและแก้ไขสถานี */}
      <Card>
        <Form method="post" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <input type="hidden" name="id" value={values.id} />

          <FormField label="จังหวัด" error={error}>
            <input name="province" className="input" value={values.province} onChange={(e) => setValues({ ...values, province: e.target.value })} />
          </FormField>

          <FormField label="ชื่อสถานี" icon={MapPin}>
            <input name="name" className="input" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
          </FormField>

          <div className="flex gap-2">
            <Button type="submit" name="intent" value="save" className="flex-1">{values.id ? 'บันทึก' : 'เพิ่มสถานี'}</Button>
            {values.id && <Button type="button" variant="outline" onClick={() => setValues(empty)}>ยกเลิก</Button>}
          </div>
        </Form>
      </Card>

      {/* แสดงผลการเพิ่ม แก้ไข หรือลบสถานี */}
      <Toast notice={notice} />

      {/* ตารางแสดงรายการสถานี */}
      <Card className="overflow-hidden p-0!">
        <div className="overflow-x-auto">
          <table className="table-cards w-full">
            <thead>
              <tr><th>สถานี</th><th>จังหวัด</th><th>รหัส</th><th>จัดการ</th></tr>
            </thead>
            <tbody>
              {locations.map((l) => (
                <tr key={l.id}>
                  <td className="font-semibold lg:whitespace-nowrap">{l.name}</td>
                  <td data-label="จังหวัด" className="lg:whitespace-nowrap">{l.province}</td>
                  <td data-label="รหัส" className="text-slate-500">{l.id}</td>
                  <td data-label="จัดการ">
                    <div className="flex gap-1">
                      {/* กดเพื่อดึงข้อมูลสถานีมาใส่ในฟอร์ม */}
                      <Button type="button" small variant="outline" onClick={() => setValues(l)} aria-label="แก้ไข">
                        <Pencil className="size-4" />
                      </Button>

                      {/* แสดงหน้าต่างยืนยันก่อนลบสถานี */}
                      <ConfirmButton intent="delete" id={l.id} variant="danger" ariaLabel="ลบ" icon={Trash2} danger confirmLabel="ลบ"
                        title="ลบสถานีนี้?" description={`${l.province} · ${l.name} จะถูกลบออกจากระบบ`}>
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
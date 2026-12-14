import { useState } from 'react';
import { Form } from 'react-router';
import { ArrowUpDown, CalendarDays, Clock, MapPin, Navigation, Search, Users } from 'lucide-react';
import type { Location } from '../../types';
import { locationOptions } from '../../utils/trips';
import Button from '../Button';
import Dropdown from '../Dropdown';
import FormField from '../FormField';

interface SearchFormProps {
  locations: Location[];
  params?: URLSearchParams; // current filters, used as starting values
}

const PASSENGER_OPTIONS = Array.from({ length: 10 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} คน` }));
const TIME_OPTIONS = [
  { value: '', label: 'ทุกช่วงเวลา' },
  { value: 'morning', label: 'เช้า (ก่อน 12:00)' },
  { value: 'afternoon', label: 'บ่าย (12:00–18:00)' },
  { value: 'evening', label: 'เย็น (หลัง 18:00)' },
];

// A GET form: submitting it puts the filters in the /trips URL query string
export default function SearchForm({ locations, params = new URLSearchParams() }: SearchFormProps) {
  const [from, setFrom] = useState(params.get('from') ?? '');
  const [to, setTo] = useState(params.get('to') ?? '');
  const [passengers, setPassengers] = useState(params.get('passengers') ?? '1');
  const [time, setTime] = useState(params.get('time') ?? '');

  // "Any station" first, and hide the station already chosen in the other field
  const stations = (excludeId: string) => [
    { value: '', label: 'ทุกสถานี' },
    ...locationOptions(locations).filter((o) => o.value !== excludeId),
  ];

  function swap() {
    setFrom(to);
    setTo(from);
  }

  return (
    <Form method="get" action="/trips" className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end">
      {params.get('type') && <input type="hidden" name="type" value={params.get('type') ?? ''} />}

      <div className="flex flex-col lg:flex-[1_1_100%] lg:flex-row lg:items-end lg:gap-2">
        <div className="min-w-0 flex-1">
          <Dropdown name="from" label="ต้นทาง" icon={MapPin} searchable options={stations(to)} value={from} onChange={setFrom} />
        </div>
        <button
          type="button"
          onClick={swap}
          aria-label="สลับต้นทางและปลายทาง"
          className="z-10 -mb-3 mt-1 grid size-9 shrink-0 place-items-center self-center rounded-full border border-slate-200 bg-white text-blue-600 shadow-sm hover:bg-blue-50 lg:m-0 lg:mb-1"
        >
          <ArrowUpDown className="size-4 lg:rotate-90" />
        </button>
        <div className="min-w-0 flex-1">
          <Dropdown name="to" label="ปลายทาง" icon={Navigation} searchable options={stations(from)} value={to} onChange={setTo} />
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-2 gap-3 lg:flex-[1.6]">
        <FormField label="วันที่เดินทาง" icon={CalendarDays}>
          <input type="date" name="date" className="input" defaultValue={params.get('date') ?? ''} />
        </FormField>
        <Dropdown name="passengers" label="จำนวนผู้โดยสาร" icon={Users} options={PASSENGER_OPTIONS} value={passengers} onChange={setPassengers} />
      </div>

      <div className="lg:flex-[0.9]">
        <Dropdown name="time" label="เวลาเดินทาง (ไม่บังคับ)" icon={Clock} options={TIME_OPTIONS} value={time} onChange={setTime} />
      </div>

      <Button type="submit" className="w-full lg:w-auto">
        <Search className="size-5" /> ค้นหาเที่ยวรถ
      </Button>
    </Form>
  );
}

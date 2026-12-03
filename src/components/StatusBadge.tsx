// Labels for both trip statuses and effective booking statuses (see utils/bookingStatus.ts)
const STATUS: Record<string, { label: string; color: string }> = {
  scheduled: { label: 'เปิดจอง', color: 'bg-blue-50 text-blue-700' },
  confirmed: { label: 'ยืนยันแล้ว', color: 'bg-blue-50 text-blue-700' },
  'checked-in': { label: 'เช็กอินแล้ว', color: 'bg-emerald-50 text-emerald-700' },
  traveling: { label: 'กำลังเดินทาง', color: 'bg-amber-50 text-amber-700' },
  completed: { label: 'เดินทางเสร็จสิ้น', color: 'bg-emerald-50 text-emerald-700' },
  'no-show': { label: 'ไม่ได้เข้าร่วมเดินทาง', color: 'bg-slate-100 text-slate-600' },
  'not-checked-in': { label: 'ยังไม่เช็กอิน', color: 'bg-slate-100 text-slate-600' },
  cancelled: { label: 'ยกเลิกแล้ว', color: 'bg-red-50 text-red-700' },
};

export default function StatusBadge({ status }: { status: string }) {
  const { label, color } = STATUS[status] ?? { label: status, color: 'bg-slate-100 text-slate-600' };
  return <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${color}`}>{label}</span>;
}

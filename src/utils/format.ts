// จัดรูปแบบข้อมูลให้แสดงผลเป็นภาษาไทย
export const formatTHB = (amount: number) =>
  `฿${amount.toLocaleString("th-TH")}`;

// แปลงวันที่ให้เป็นรูปแบบภาษาไทย
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("th-TH", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// แปลงเวลาเป็นรูปแบบ 24 ชั่วโมง
export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

export function formatDuration(from: string, to: string) {
  const minutes = (new Date(to).getTime() - new Date(from).getTime()) / 60000;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h ? `${h} ชม.` : ""} ${m ? `${m} นาที` : ""}`.trim();
}

export const formatSeat = (seat: number) => String(seat).padStart(2, "0");

export const formatSeats = (seats: number[]) =>
  seats.map(formatSeat).join(", ");

export const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}`;

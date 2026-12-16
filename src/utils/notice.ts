import { data } from "react-router";
import type { Notice } from "../types";

export const success = (message: string): Notice => ({ ok: true, message });

export const failure = (message: string) =>
  data<Notice>({ ok: false, message }, { status: 400 });

// สรุปผลการ Check-in หลายคน
export function bulkResult({
  done,
  failedCount,
  reasons,
}: {
  done: number;
  failedCount: number;
  reasons: string[];
}) {
  if (failedCount === 0) return success(`เช็กอินสำเร็จ ${done} คน`);

  const message = `สำเร็จ ${done} คน · ไม่สำเร็จ ${failedCount} คน (${reasons.join(", ")})`;
  return done > 0 ? { ok: false, message } : failure(message);
}

// ข้อความเมื่อเชื่อมต่อเซิร์ฟเวอร์ไม่ได้
export const SERVER_ERROR = "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง";

import { useEffect, useRef, useState } from "react";
import { useFetcher } from "react-router";
import type { Notice } from "../types";

export const ADMIN_FETCHER_KEY = "admin-action";

// ส่งข้อมูลไปหา action โดยไม่ต้องเปลี่ยนหน้า เช็คข้อมูล สถานะ จัดการ error จัดการถ้าเสร็จ
export const useActionFetcher = (onSuccess: () => void) => {
  const fetcher = useFetcher<Notice>({ key: ADMIN_FETCHER_KEY });
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const previousResult = useRef<Notice | undefined>(undefined);

  useEffect(() => {
    // รอให้ได้ผลลัพธ์ใหม่จาก action ก่อน
    if (
      !waiting ||
      fetcher.state !== "idle" ||
      fetcher.data === previousResult.current
    )
      return;

    setWaiting(false);

    if (fetcher.data?.ok) onSuccess();
    else setError(fetcher.data?.message ?? "");
  }, [waiting, fetcher.state, fetcher.data, onSuccess]);

  function send(form: FormData | Record<string, string>) {
    previousResult.current = fetcher.data;
    setError("");
    setWaiting(true);

    // ส่งข้อมูลด้วย POST
    void fetcher.submit(form, { method: "post" });
  }

  return { send, busy: waiting, error, clearError: () => setError("") };
};

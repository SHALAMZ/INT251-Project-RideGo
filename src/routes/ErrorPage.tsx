import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { TriangleAlert } from "lucide-react";
import { ApiError } from "../api/client";
import { buttonClass } from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";

export default function ErrorPage() {
  const error = useRouteError();
  let message = "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง";
  if (isRouteErrorResponse(error)) message = `${error.status} – ${error.data}`;
  else if (error instanceof ApiError && error.status === 404)
    message = "ไม่พบข้อมูลที่ต้องการ";
  else if (error instanceof TypeError)
    message =
      "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาเปิด json-server (npm run server)";
  else if (error instanceof Error) message = error.message;

  return (
    <Card>
      <EmptyState icon={TriangleAlert} message={message}>
        <Link to="/" className={buttonClass("outline")}>
          กลับหน้าแรก
        </Link>
      </EmptyState>
    </Card>
  );
}

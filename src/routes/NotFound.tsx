import { Link } from "react-router";
import { MapPinOff } from "lucide-react";
import { buttonClass } from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";

export default function NotFound() {
  return (
    <Card>
      <EmptyState icon={MapPinOff} message="404 – ไม่พบหน้าที่คุณต้องการ">
        <Link to="/" className={buttonClass()}>
          กลับหน้าแรก
        </Link>
      </EmptyState>
    </Card>
  );
}

import { useNavigate } from 'react-router';
import { CircleCheck } from 'lucide-react';
import { usePassenger } from '../../context/PassengerContext';
import { useCompletedTrip } from '../../utils/useCompletedTrip';

import Button from '../Button';
import Modal from '../Modal';

// Pops up once when the passenger's checked-in trip is marked completed
export default function CompletionModal() {
  const { passenger } = usePassenger().state;
  const { booking, markSeen } = useCompletedTrip(passenger?.phone);
  const navigate = useNavigate();

  if (!booking) return null;

  function goToReview() {
    if (!booking) return;
    markSeen();
    navigate(`/tickets/${booking.id}/review`);
  }

  return (
    <Modal onClose={markSeen}>
      <div className="flex flex-col items-center text-center">
        <span className="grid size-16 place-items-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/50">
          <CircleCheck className="size-9 text-emerald-600" />
        </span>
        <h2 className="mt-4 text-xl font-bold">เดินทางถึงจุดหมายแล้ว!</h2>
        <p className="mt-2 text-sm text-slate-600">
          ขอบคุณที่ไว้วางใจเดินทางกับ RideGo ร่วมแบ่งปันประสบการณ์และให้คะแนนคนขับของคุณ
        </p>
        <div className="mt-6 flex w-full flex-col gap-2">
          <Button onClick={goToReview}>ให้คะแนนการเดินทาง</Button>
          <Button variant="outline" onClick={markSeen}>ไว้ภายหลัง</Button>
        </div>
      </div>
    </Modal>
  );
}

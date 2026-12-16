import { Bus, Van } from 'lucide-react';
import type { VehicleType } from '../types';
import { VEHICLE_LABEL } from '../utils/trips';

interface VehicleBadgeProps {
  type: VehicleType;
  small?: boolean;
}

// กล่องสีฟ้าพร้อมไอคอนรถบัสหรือรถตู้
export default function VehicleBadge({ type, small = false }: VehicleBadgeProps) {
  const Icon = type === 'Bus' ? Bus : Van;
  return (
    <span
      title={VEHICLE_LABEL[type]}
      className={`grid shrink-0 place-items-center bg-blue-50 text-blue-600 ring-1 ring-blue-100 ${small ? 'size-8 rounded-lg' : 'size-11 rounded-xl'}`}
    >
      <Icon className={small ? 'size-4' : 'size-6'} strokeWidth={1.75} />
    </span>
  );
}

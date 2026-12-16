export type VehicleType = 'Bus' | 'Van';
export type TripStatus = 'scheduled' | 'completed' | 'cancelled';
export type BookingStatus = 'confirmed' | 'checked-in' | 'cancelled';

export interface Location {
  id: string;
  province: string;
  name: string;
}

export interface Driver {
  id: string;
  name: string;
  photo: string;
}

export interface Trip {
  id: string;
  originId: string;
  destinationId: string;
  driverId: string;
  vehicleType: VehicleType;
  departureTime: string; // เวลาออกเดินทาง
  arrivalTime: string;
  price: number;
  capacity: number;
  status: TripStatus;
}

export interface Booking {
  id: string;
  tripId: string;
  passengerName: string;
  phone: string;
  seatNumbers: number[];
  totalPrice: number;
  status: BookingStatus;
  checkedInSeats?: number[]; // ที่นั่งที่ Check-in แล้ว
  rating: number | null;
  review: string;
}

export interface Passenger {
  name: string;
  phone: string;
}

export interface AppData {
  locations: Location[];
  drivers: Driver[];
  trips: Trip[];
  bookings: Booking[];
}

// ข้อมูลเที่ยวรถที่รวมข้อมูลสถานี คนขับ และที่นั่งแล้ว
export interface TripView extends Trip {
  origin: Location;
  destination: Location;
  driver: Driver;
  driverRating: number;
  bookedSeats: number[];
  seatsLeft: number;
}

// ข้อมูลผลลัพธ์จาก Action ที่ใช้แสดง Toast
export interface Notice {
  ok: boolean;
  message: string;
}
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
  departureTime: string; // "2026-12-10T08:00"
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
  checkedInSeats?: number[]; // seats whose passengers have boarded (older records may not have it)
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

// A trip joined with its related data, ready to display
export interface TripView extends Trip {
  origin: Location;
  destination: Location;
  driver: Driver;
  driverRating: number;
  bookedSeats: number[];
  seatsLeft: number;
}

// Result returned by admin route actions, shown in a Toast
export interface Notice {
  ok: boolean;
  message: string;
}

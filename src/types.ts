export type Category =
  | "hotel"
  | "airport"
  | "attraction"
  | "restaurant"
  | "subway"
  | "park";

export type TransportMode = "walk" | "subway" | "taxi" | "uber" | "flight" | "ferry";

export type ActivityStatus = "planned" | "next" | "in-progress" | "completed" | "skipped";

export type BookingStatus = "not-started" | "researching" | "booked" | "cancelled";

export type Priority = "required" | "recommended" | "optional";

export interface CostEstimate {
  minimum: number;
  maximum: number;
  currency: "USD";
}

export interface TripLocation {
  id: string;
  name: string;
  address: string;
  category: Category;
  reservationRequired: boolean;
  bookingUrl?: string;
  websiteUrl?: string;
  googleMapsUrl: string;
  estimatedDurationMinutes: number;
  familyNotes?: string[];
  childFriendly: boolean;
  costEstimate?: CostEstimate;
  markerNumber?: number;
}

export interface TransportSegment {
  mode: TransportMode;
  origin: string;
  destination: string;
  estimatedMinutes: number;
  estimatedCostMinimum: number;
  estimatedCostMaximum: number;
  subwayLines?: string[];
  stepByStepDirections: string[];
  googleMapsUrl?: string;
  childSeatRequired?: boolean;
}

export interface ItineraryActivity {
  id: string;
  day: 1 | 2 | 3;
  date: string;
  startTime: string;
  endTime?: string;
  title: string;
  locationId?: string;
  description: string;
  status: ActivityStatus;
  reservationRequired: boolean;
  reservationId?: string;
  transportation?: TransportSegment;
  estimatedCost?: number;
  priority: Priority;
  fallbackActivityId?: string;
  notes: string[];
  isRestBlock?: boolean;
}

export interface BookingItem {
  id: string;
  title: string;
  subtitle?: string;
  status: BookingStatus;
  confirmationNumber?: string;
  amountPaid?: number;
  refundable?: boolean;
  cancellationDeadline?: string;
  link?: string;
  notes?: string;
  protected?: boolean;
}

export interface ExpenseEntry {
  id: string;
  category:
    | "Flights"
    | "Hotel"
    | "Attractions"
    | "Restaurants"
    | "Subway"
    | "Taxi/Uber"
    | "Shopping"
    | "Miscellaneous";
  label: string;
  estimatedCost: number;
  estimatedLow?: number;
  estimatedHigh?: number;
  actualCost?: number;
  paidBy?: string;
  paymentStatus?: "unpaid" | "paid";
  receiptNote?: string;
  day?: 1 | 2 | 3 | null;
}

export interface FlightInfo {
  airline: string;
  flightNumber?: string;
  cabin?: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime?: string;
  durationMinutes?: number;
  seats?: string[];
  status: string;
  protected?: boolean;
}

export interface HotelInfo {
  name: string;
  address: string;
  roomType: string;
  occupancy: string;
  breakfast: string;
  luggageStorage: boolean;
  checkInTime: string;
  checkOutTime: string;
  reservationStatus: string;
  pricePerNight?: number;
  nights?: number;
  protected?: boolean;
}

export type EnergyLevel = "high" | "okay" | "tired";
export type WeatherCondition = "clear" | "rainy" | "unknown";

export const SCHEMA_VERSION = 3;

export interface RideBookingRecord {
  activityId: string;
  rideType: string;
  driverName: string;
  vehicle: string;
  plate: string;
  etaMinutes: number;
  fare: number;
  confirmationCode: string;
  bookedAt: string;
}

export interface HotelCheckInRecord {
  roomNumber: string;
  confirmationCode: string;
  checkedInAt: string;
}

export interface FlightCheckInRecord {
  seat: string;
  gate: string;
  boardingGroup: string;
  confirmationCode: string;
  checkedInAt: string;
}

export interface TripState {
  schemaVersion: number;
  outboundFlight: FlightInfo;
  returnFlight: FlightInfo;
  hotel: HotelInfo;
  activities: ItineraryActivity[];
  bookings: BookingItem[];
  expenses: ExpenseEntry[];
  locations: Record<string, TripLocation>;
  energyLevel: EnergyLevel;
  weather: WeatherCondition;
  tripModeActive: boolean;
  childSeatPlanConfirmed: boolean;
  lastVerified: string | null;
  rideBookings: Record<string, RideBookingRecord>;
  hotelCheckIn: HotelCheckInRecord | null;
  flightCheckIns: { outbound: FlightCheckInRecord | null; return: FlightCheckInRecord | null };
}


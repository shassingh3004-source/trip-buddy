import type { TripState } from "../types";
import { SCHEMA_VERSION } from "../types";

const STORAGE_KEY = "nyc-trip-prototype-state-v1";

/**
 * Migrates older/foreign trip data into the current schema shape, filling in any
 * new required fields with safe defaults rather than discarding the whole object.
 * Returns null if the data doesn't look like trip data at all.
 */
export function migrateState(raw: unknown): TripState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<TripState> & Record<string, unknown>;

  if (!Array.isArray(r.activities) || !Array.isArray(r.bookings) || !Array.isArray(r.expenses)) {
    return null;
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    outboundFlight: (r.outboundFlight as TripState["outboundFlight"]) ?? undefined!,
    returnFlight: (r.returnFlight as TripState["returnFlight"]) ?? undefined!,
    hotel: (r.hotel as TripState["hotel"]) ?? undefined!,
    activities: r.activities as TripState["activities"],
    bookings: r.bookings as TripState["bookings"],
    expenses: r.expenses as TripState["expenses"],
    locations: (r.locations as TripState["locations"]) ?? {},
    energyLevel: (r.energyLevel as TripState["energyLevel"]) ?? "high",
    weather: (r.weather as TripState["weather"]) ?? "unknown",
    tripModeActive: false,
    childSeatPlanConfirmed: Boolean(r.childSeatPlanConfirmed),
    lastVerified: (r.lastVerified as string | null) ?? null,
    rideBookings: (r.rideBookings as TripState["rideBookings"]) ?? {},
    hotelCheckIn: (r.hotelCheckIn as TripState["hotelCheckIn"]) ?? null,
    flightCheckIns: (r.flightCheckIns as TripState["flightCheckIns"]) ?? { outbound: null, return: null },
  };
}

export function saveState(state: TripState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Could not save trip data", e);
  }
}

export function loadState(): TripState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return migrateState(JSON.parse(raw));
  } catch (e) {
    console.error("Could not load trip data", e);
    return null;
  }
}

export function exportStateToFile(state: TripState) {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `nyc-trip-prototype-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Validates and migrates an imported JSON file; throws a readable error if it doesn't fit. */
export function importStateFromFile(file: File): Promise<TripState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        const migrated = migrateState(parsed);
        if (!migrated) {
          reject(new Error("This file doesn't look like valid trip data (missing activities/bookings/expenses)."));
          return;
        }
        resolve(migrated);
      } catch (e) {
        reject(new Error("This file isn't valid JSON."));
      }
    };
    reader.onerror = () => reject(new Error("Couldn't read the file."));
    reader.readAsText(file);
  });
}

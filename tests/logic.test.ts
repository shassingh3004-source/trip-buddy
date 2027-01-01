import { describe, it, expect } from "vitest";
import {
  needsTaxiAlternative,
  shouldSkipZoo,
  computeHotelDepartureTime,
  computeAirportArrivalTime,
  formatTime,
} from "../src/utils/logic";
import { migrateState } from "../src/utils/storage";

describe("low-walking rule", () => {
  it("recommends a taxi alternative when walking exceeds 12 minutes", () => {
    expect(needsTaxiAlternative(13)).toBe(true);
    expect(needsTaxiAlternative(12)).toBe(false);
    expect(needsTaxiAlternative(5)).toBe(false);
  });
});

describe("Sunday-flight rule", () => {
  it("skips the zoo when the return flight departs before 5:00 PM", () => {
    expect(shouldSkipZoo("16:30")).toBe(true);
    expect(shouldSkipZoo("17:00")).toBe(false);
    expect(shouldSkipZoo("18:59")).toBe(false); // the demo return flight's departure time
  });
});

describe("hotel departure math", () => {
  it("computes airport arrival as flight departure minus 2 hours", () => {
    expect(computeAirportArrivalTime("18:59")).toBe("16:59");
  });
  it("computes hotel departure as airport arrival minus 75 minutes", () => {
    expect(computeHotelDepartureTime("18:59")).toBe("15:44");
  });
});

describe("formatTime", () => {
  it("formats 24h time to 12h with AM/PM", () => {
    expect(formatTime("07:29")).toBe("7:29 AM");
    expect(formatTime("18:59")).toBe("6:59 PM");
    expect(formatTime("00:05")).toBe("12:05 AM");
    expect(formatTime("12:00")).toBe("12:00 PM");
  });
});

describe("schema migration/validation", () => {
  it("rejects data missing the required arrays", () => {
    expect(migrateState({ foo: "bar" })).toBeNull();
    expect(migrateState(null)).toBeNull();
    expect(migrateState("not an object")).toBeNull();
  });

  it("fills in missing fields with safe defaults on valid-shaped data", () => {
    const migrated = migrateState({ activities: [], bookings: [], expenses: [] });
    expect(migrated).not.toBeNull();
    expect(migrated?.energyLevel).toBe("high");
    expect(migrated?.weather).toBe("unknown");
    expect(migrated?.childSeatPlanConfirmed).toBe(false);
    expect(migrated?.tripModeActive).toBe(false);
  });
});

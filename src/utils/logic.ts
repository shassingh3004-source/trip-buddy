import type { EnergyLevel, WeatherCondition } from "../types";

/** Low-walking rule: any walking segment over 12 minutes should surface a taxi alternative. */
export function needsTaxiAlternative(walkMinutes: number): boolean {
  return walkMinutes > 12;
}

/** Child-energy rule copy, shown when the child's energy level changes. */
export function energyGuidance(level: EnergyLevel): string {
  switch (level) {
    case "tired":
      return "Optional activities are hidden. Consider heading back to the hotel and switching long subway transfers to taxis. Meals, confirmed reservations, and airport deadlines stay on the plan.";
    case "okay":
      return "Pace is fine — keep an eye on the next required stop and skip anything optional if the mood shifts.";
    case "high":
      return "Full plan is on. Great time to add an optional stop if there's a gap.";
  }
}

export function weatherGuidance(weather: WeatherCondition): string | null {
  if (weather !== "rainy") return null;
  return "Rain plan: keep the Statue of Liberty only if already booked and operating. Swap outdoor DUMBO time for the Oculus or another indoor stop. Shorten Central Park to a quick zoo visit or an indoor Midtown activity.";
}

/** Sunday-flight rule: if the return flight departs before 5 PM, replace the zoo with a lighter stop. */
export function shouldSkipZoo(returnFlightTime: string): boolean {
  return returnFlightTime < "17:00";
}

/** Hotel departure time = (flight departure − 2h) − 75 minutes. */
export function computeHotelDepartureTime(flightDepartureTime: string): string {
  const [h, m] = flightDepartureTime.split(":").map(Number);
  const totalMinutes = h * 60 + m - 120 - 75;
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const outH = Math.floor(normalized / 60);
  const outM = normalized % 60;
  return `${String(outH).padStart(2, "0")}:${String(outM).padStart(2, "0")}`;
}

export function computeAirportArrivalTime(flightDepartureTime: string): string {
  const [h, m] = flightDepartureTime.split(":").map(Number);
  const totalMinutes = h * 60 + m - 120;
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const outH = Math.floor(normalized / 60);
  const outM = normalized % 60;
  return `${String(outH).padStart(2, "0")}:${String(outM).padStart(2, "0")}`;
}

export function formatTime(time24: string): string {
  const [h, m] = time24.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

/** Subway fare rule: adult fare is $3/entry; children ride free under 44" with a paying adult. */
export const SUBWAY_FARE_PER_ADULT = 3;

/** Delay rule copy, shown when the Statue of Liberty visit runs more than 45 min late. */
export const DELAY_RULE_NOTE =
  "Running more than 45 minutes late: keep lunch and the 9/11 Memorial, make the Financial District stops optional, reduce DUMBO to 45–60 minutes, and take a taxi back to the hotel.";

import type { TripState } from "../types";
import { locations } from "../data/tripData";
import { formatTime } from "../utils/logic";
import { bookingStatusStyle } from "../utils/colors";
import ActivityCard from "./ActivityCard";
import ContingencyPresets, { type PresetId } from "./ContingencyPresets";
import ChildSeatSafetyCard from "./ChildSeatSafetyCard";
import {
  CalendarClock,
  Hotel,
  Plane,
  Users,
  PhoneCall,
  Cloud,
  AlertTriangle,
  PlaneTakeoff,
  KeyRound,
  Ticket,
} from "lucide-react";

function tripPhase(): { phase: string; daysUntil: number } {
  const now = new Date();
  const start = new Date("2026-12-18T00:00:00");
  const end = new Date("2026-12-21T00:00:00");
  const msPerDay = 86400000;
  const daysUntil = Math.ceil((start.getTime() - now.getTime()) / msPerDay);

  if (now < start) return { phase: "Planning", daysUntil };
  if (now >= start && now < new Date("2026-12-19T00:00:00")) return { phase: "Day 1", daysUntil: 0 };
  if (now >= new Date("2026-12-19T00:00:00") && now < new Date("2026-12-20T00:00:00"))
    return { phase: "Day 2", daysUntil: 0 };
  if (now >= new Date("2026-12-20T00:00:00") && now < end) return { phase: "Day 3", daysUntil: 0 };
  return { phase: "Trip completed", daysUntil: 0 };
}

export default function Dashboard({
  state,
  onEnergyChange,
  onWeatherChange,
  onGo,
  onApplyPreset,
  onChildSeatConfirmToggle,
  onBookRide,
  onHotelCheckIn,
  onFlightCheckIn,
}: {
  state: TripState;
  onEnergyChange: (e: TripState["energyLevel"]) => void;
  onWeatherChange: (w: TripState["weather"]) => void;
  onGo: (view: "itinerary" | "bookings" | "expenses") => void;
  onApplyPreset: (id: PresetId) => void;
  onChildSeatConfirmToggle: (v: boolean) => void;
  onBookRide: (activityId: string) => void;
  onHotelCheckIn: () => void;
  onFlightCheckIn: (which: "outbound" | "return") => void;
}) {
  const { phase, daysUntil } = tripPhase();
  const nextAction =
    state.activities.find((a) => a.status === "next") ??
    state.activities.find((a) => a.status === "planned");
  const nextLoc = nextAction?.locationId ? locations[nextAction.locationId] : undefined;

  const bookingsNeeded = state.bookings.filter((b) => b.status !== "booked" && b.status !== "cancelled");
  const totalEstimated = state.expenses.reduce((s, e) => s + (e.actualCost ?? e.estimatedCost), 0);
  const bookedCount = state.bookings.filter((b) => b.status === "booked").length;
  const bookingPct = Math.round((bookedCount / state.bookings.length) * 100);

  return (
    <div className="pb-28 pt-4 px-4">
      <div className="rounded-2xl bg-[var(--color-ink)] p-5 text-white">
        <p className="text-xs uppercase tracking-widest text-white/60">{phase}</p>
        <h1 className="font-display mt-1 text-2xl font-bold leading-tight">New York Family Trip</h1>
        <p className="mt-0.5 text-sm text-white/70">December 18–20, 2026 · portfolio demo</p>
        <div className="mt-4 flex items-center gap-4">
          <div>
            <div className="font-mono-data text-3xl font-bold text-[var(--color-line-yellow)]">
              {daysUntil > 0 ? daysUntil : "—"}
            </div>
            <div className="text-[11px] text-white/60">{daysUntil > 0 ? "days to go" : "underway"}</div>
          </div>
          <div className="h-10 w-px bg-white/15" />
          <div className="flex items-center gap-1.5 text-sm text-white/80">
            <Users size={15} /> 2 adults + Maya (6)
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] text-white/60">
            <span>Booking progress</span>
            <span>{bookingPct}%</span>
          </div>
          <div className="mt-1 h-1.5 w-full rounded-full bg-white/15">
            <div className="h-1.5 rounded-full bg-[var(--color-line-green)]" style={{ width: `${bookingPct}%` }} />
          </div>
        </div>
      </div>

      {nextAction && (
        <div className="mt-4">
          <h2 className="font-display px-1 text-sm font-bold uppercase tracking-wide text-[var(--color-ink-soft)]">
            Next action
          </h2>
          <div className="mt-2">
            <ActivityCard
              activity={nextAction}
              location={nextLoc}
              compact
              rideBooking={state.rideBookings[nextAction.id]}
              onBookRide={() => onBookRide(nextAction.id)}
            />
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          onClick={() => onGo("bookings")}
          className="rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4 text-left"
        >
          <CalendarClock size={18} className="text-[var(--color-line-orange)]" />
          <p className="mt-2 font-display text-lg font-bold">{bookingsNeeded.length}</p>
          <p className="text-xs text-[var(--color-ink-soft)]">bookings still needed</p>
        </button>
        <button
          onClick={() => onGo("expenses")}
          className="rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4 text-left"
        >
          <span className="font-mono-data text-[var(--color-line-green)] text-lg">$</span>
          <p className="mt-2 font-display text-lg font-bold">${totalEstimated.toLocaleString()}</p>
          <p className="text-xs text-[var(--color-ink-soft)]">estimated total spend</p>
        </button>
      </div>

      <div className="mt-4 rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4">
        <div className="flex items-center gap-2">
          <Hotel size={16} className="text-[var(--color-line-blue)]" />
          <p className="text-sm font-semibold">{state.hotel.name}</p>
        </div>
        <p className="mt-0.5 pl-6 text-xs text-[var(--color-ink-soft)]">{state.hotel.address}</p>
        <div className="mt-3 flex items-center gap-2">
          <Plane size={16} className="text-[var(--color-line-blue)]" />
          <p className="text-sm">
            {state.outboundFlight.origin.split(" (")[1]?.replace(")", "") ?? "DFW"} →{" "}
            {state.outboundFlight.destination.split(" (")[1]?.replace(")", "") ?? "LGA"} at{" "}
            <span className="font-mono-data">{formatTime(state.outboundFlight.departureTime)}</span>
          </p>
        </div>
        <p className="pl-6 text-xs text-[var(--color-ink-soft)]">{state.outboundFlight.status}</p>
        {state.outboundFlight.seats && (
          <p className="pl-6 mt-0.5 text-[11px] font-mono-data text-[var(--color-ink-soft)]/70">
            Seats {state.outboundFlight.seats.join(" / ")}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2 pl-6">
          <button
            onClick={onHotelCheckIn}
            className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-1.5 text-[11px] font-semibold text-[var(--color-ink-soft)]"
          >
            <KeyRound size={12} /> {state.hotelCheckIn ? "View digital key" : "Digital check-in"}
          </button>
          <button
            onClick={() => onFlightCheckIn("outbound")}
            className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-1.5 text-[11px] font-semibold text-[var(--color-ink-soft)]"
          >
            <Ticket size={12} /> {state.flightCheckIns.outbound ? "View boarding pass" : "Web check-in"}
          </button>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-[var(--color-line-red)]/[0.06] p-2.5">
          <PlaneTakeoff size={14} className="mt-0.5 shrink-0 text-[var(--color-line-red)]" />
          <p className="text-[11px] text-[var(--color-line-red)]">
            Sunday: leave the hotel by <span className="font-mono-data font-semibold">4:00 PM</span> for the return
            flight ({state.returnFlight.flightNumber} at {formatTime(state.returnFlight.departureTime)}) — this is a
            hard boundary.
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-3.5 text-xs text-[var(--color-ink-soft)]">
        <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[var(--color-line-orange)]" />
        Portfolio prototype — every flight, hotel, price, and booking on this page is fictional sample data.
      </div>

      <div className="mt-4">
        <ContingencyPresets onApply={onApplyPreset} />
      </div>

      <div className="mt-4">
        <ChildSeatSafetyCard confirmed={state.childSeatPlanConfirmed} onToggle={onChildSeatConfirmToggle} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4">
          <p className="text-xs font-semibold text-[var(--color-ink-soft)]">Maya's energy</p>
          <div className="mt-2 flex gap-1.5">
            {(["high", "okay", "tired"] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => onEnergyChange(lvl)}
                className={`flex-1 min-h-[44px] rounded-lg py-1.5 text-[11px] font-semibold capitalize ${
                  state.energyLevel === lvl
                    ? "bg-[var(--color-ink)] text-white"
                    : "bg-black/5 text-[var(--color-ink-soft)]"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4">
          <p className="flex items-center gap-1 text-xs font-semibold text-[var(--color-ink-soft)]">
            <Cloud size={13} /> Weather
          </p>
          <div className="mt-2 flex gap-1.5">
            {(["clear", "rainy", "unknown"] as const).map((w) => (
              <button
                key={w}
                onClick={() => onWeatherChange(w)}
                className={`flex-1 min-h-[44px] rounded-lg py-1.5 text-[11px] font-semibold capitalize ${
                  state.weather === w ? "bg-[var(--color-ink)] text-white" : "bg-black/5 text-[var(--color-ink-soft)]"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button onClick={() => onGo("itinerary")} className="mt-4 w-full rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4 text-left">
        <p className="text-xs font-semibold text-[var(--color-ink-soft)]">Today's itinerary</p>
        <p className="mt-1 font-display text-sm font-bold">View the full day-by-day plan →</p>
      </button>

      <div className="mt-4 rounded-2xl border border-[var(--color-line-red)]/20 bg-[var(--color-line-red)]/[0.04] p-4">
        <div className="flex items-center gap-2">
          <PhoneCall size={16} className="text-[var(--color-line-red)]" />
          <p className="text-sm font-semibold text-[var(--color-line-red)]">Emergency information</p>
        </div>
        <ul className="mt-2 space-y-1 text-xs text-[var(--color-ink-soft)]">
          <li>US emergency services: 911</li>
          <li>Hotel front desk: {state.hotel.name}, {state.hotel.address}</li>
          <li>Keep travel documents and medication with the family at all times on Day 3</li>
        </ul>
      </div>

      <div className="mt-4">
        <h2 className="font-display px-1 text-sm font-bold uppercase tracking-wide text-[var(--color-ink-soft)] mb-2">
          Bookings needing attention
        </h2>
        <div className="space-y-2">
          {bookingsNeeded.slice(0, 3).map((b) => {
            const s = bookingStatusStyle(b.status);
            return (
              <div key={b.id} className="flex items-center justify-between rounded-xl border border-black/5 bg-[var(--color-paper-raised)] p-3">
                <p className="text-sm font-medium">{b.title}</p>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${s.className}`}>{s.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

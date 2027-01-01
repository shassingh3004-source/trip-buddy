import type { ItineraryActivity, TripState } from "../types";
import { locations, mapsDirections, mapsSearch } from "../data/tripData";
import { formatTime } from "../utils/logic";
import { X, MapPin, Check, SkipForward, Bed, Ticket } from "lucide-react";

export default function TripMode({
  state,
  onStatusChange,
  onEnergyChange,
  onClose,
}: {
  state: TripState;
  onStatusChange: (id: string, status: ItineraryActivity["status"]) => void;
  onEnergyChange: (e: TripState["energyLevel"]) => void;
  onClose: () => void;
}) {
  const active = [...state.activities]
    .filter((a) => a.id !== "d3-fallback")
    .sort((a, b) => a.day - b.day || a.startTime.localeCompare(b.startTime));

  const current =
    active.find((a) => a.status === "next" || a.status === "in-progress") ??
    active.find((a) => a.status === "planned");
  const currentIndex = current ? active.findIndex((a) => a.id === current.id) : -1;
  const next = currentIndex >= 0 ? active.slice(currentIndex + 1).find((a) => a.status !== "completed" && a.status !== "skipped") : undefined;

  const currentLoc = current?.locationId ? locations[current.locationId] : undefined;

  if (!current) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--color-ink)] p-6 text-center text-white">
        <p className="font-display text-2xl font-bold">Trip complete 🎉</p>
        <p className="mt-2 text-white/70 text-sm">Every activity has been marked complete or skipped.</p>
        <button onClick={onClose} className="mt-6 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold">
          Close Trip Mode
        </button>
      </div>
    );
  }

  const directionsUrl = current.transportation
    ? mapsDirections(current.transportation.origin, current.transportation.destination)
    : currentLoc?.googleMapsUrl ?? mapsSearch(current.title);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--color-ink)] text-white pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+16px)]">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--color-line-yellow)]">
          Trip mode · Day {current.day}
        </span>
        <button onClick={onClose} className="rounded-full bg-white/10 p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Close Trip Mode">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pt-4">
        <p className="text-xs uppercase tracking-widest text-white/50">Current</p>
        <h1 className="font-display mt-1 text-3xl font-bold leading-tight">{current.title}</h1>
        <p className="font-mono-data mt-1 text-lg text-[var(--color-line-yellow)]">
          {formatTime(current.startTime)}
          {current.endTime ? ` – ${formatTime(current.endTime)}` : ""}
        </p>
        {current.reservationRequired && (
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-line-orange)]/20 px-3 py-1 text-xs font-semibold text-[var(--color-line-orange)]">
            <Ticket size={13} /> Reservation required
          </span>
        )}
        {current.notes.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {current.notes.map((n, i) => (
              <li key={i} className="text-sm text-white/70">
                • {n}
              </li>
            ))}
          </ul>
        )}
        {current.estimatedCost !== undefined && (
          <p className="mt-3 font-mono-data text-sm text-white/70">Estimated cost: ${current.estimatedCost}</p>
        )}

        <a
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--color-line-yellow)] py-4 text-base font-bold text-[var(--color-ink)] active:scale-[0.98] transition-transform"
        >
          <MapPin size={18} /> Open directions
        </a>

        {next && (
          <div className="mt-6 rounded-2xl bg-white/5 p-4">
            <p className="text-xs uppercase tracking-widest text-white/50">Next</p>
            <p className="font-display mt-1 text-lg font-bold">{next.title}</p>
            <p className="font-mono-data mt-0.5 text-sm text-white/70">
              Leave by {formatTime(next.startTime)}
              {next.transportation ? ` · ${next.transportation.mode}, ~${next.transportation.estimatedMinutes} min` : ""}
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 px-5 pb-5 pt-3">
        <button
          onClick={() => onStatusChange(current.id, "completed")}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--color-line-green)] py-3.5 text-sm font-bold"
        >
          <Check size={16} /> Mark complete
        </button>
        <button
          onClick={() => onStatusChange(current.id, "skipped")}
          className="flex items-center justify-center gap-2 rounded-2xl bg-white/10 py-3.5 text-sm font-bold"
        >
          <SkipForward size={16} /> Skip
        </button>
        <button
          onClick={() => onEnergyChange("tired")}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--color-line-orange)]/20 py-3.5 text-sm font-bold text-[var(--color-line-orange)]"
        >
          <Bed size={16} /> Maya is tired
        </button>
        <button
          onClick={() => {
            const hotelActivity = active.find((a) => a.locationId === "hotel" && a.status !== "completed");
            if (hotelActivity) onStatusChange(hotelActivity.id, "next");
          }}
          className="flex items-center justify-center gap-2 rounded-2xl bg-white/10 py-3.5 text-sm font-bold"
        >
          Return to hotel
        </button>
      </div>
    </div>
  );
}

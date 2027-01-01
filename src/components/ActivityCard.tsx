import { MapPin, Check, SkipForward, Ticket, Clock, ExternalLink, Car, CheckCircle2 } from "lucide-react";
import type { ItineraryActivity, TripLocation, RideBookingRecord } from "../types";
import { trackColor, priorityBadge } from "../utils/colors";
import { formatTime, needsTaxiAlternative } from "../utils/logic";
import { mapsSearch, mapsDirections } from "../data/tripData";

export default function ActivityCard({
  activity,
  location,
  onStatusChange,
  compact = false,
  rideBooking,
  onBookRide,
}: {
  activity: ItineraryActivity;
  location?: TripLocation;
  onStatusChange?: (status: ItineraryActivity["status"]) => void;
  compact?: boolean;
  rideBooking?: RideBookingRecord;
  onBookRide?: () => void;
}) {
  const isRideable = activity.transportation?.mode === "uber" || activity.transportation?.mode === "taxi";
  const color = trackColor(activity);
  const badge = priorityBadge(activity.priority);
  const isDone = activity.status === "completed";
  const isSkipped = activity.status === "skipped";
  const transportAlert =
    activity.transportation?.mode === "walk" &&
    needsTaxiAlternative(activity.transportation.estimatedMinutes);

  return (
    <div
      className={`rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4 shadow-sm ${
        isSkipped ? "opacity-50" : ""
      }`}
      style={{ ["--track-color" as string]: color }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-mono-data text-[var(--color-ink-soft)]">
            <Clock size={13} />
            {formatTime(activity.startTime)}
            {activity.endTime ? ` – ${formatTime(activity.endTime)}` : ""}
          </div>
          <h3 className={`font-display text-base font-bold leading-snug mt-0.5 ${isDone ? "line-through" : ""}`}>
            {activity.title}
          </h3>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${badge.className}`}>
          {badge.label}
        </span>
      </div>

      {!compact && activity.description && (
        <p className="mt-2 text-sm text-[var(--color-ink-soft)]">{activity.description}</p>
      )}

      {!compact && activity.notes.length > 0 && (
        <ul className="mt-2 space-y-1">
          {activity.notes.map((n, i) => (
            <li key={i} className="text-xs text-[var(--color-ink-soft)] flex gap-1.5">
              <span className="text-[var(--color-line-orange)]">•</span>
              {n}
            </li>
          ))}
        </ul>
      )}

      {activity.transportation && !compact && (
        <div className="mt-3 rounded-xl bg-[var(--color-line-blue)]/[0.06] p-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--color-line-blue)] uppercase tracking-wide">
              {activity.transportation.mode}
              {activity.transportation.subwayLines ? ` (${activity.transportation.subwayLines.join("/")})` : ""}
            </span>
            <span className="font-mono-data text-[var(--color-ink-soft)]">
              ~{activity.transportation.estimatedMinutes} min
              {activity.transportation.estimatedCostMaximum > 0
                ? ` · $${activity.transportation.estimatedCostMinimum}–${activity.transportation.estimatedCostMaximum}`
                : " · free"}
            </span>
          </div>
          {activity.transportation.childSeatRequired && (
            <p className="mt-1 text-[11px] text-[var(--color-line-red)]">Confirm child seat — standard Uber is not guaranteed to have one</p>
          )}
          {transportAlert && (
            <p className="mt-1 text-[11px] text-[var(--color-line-orange)]">
              Walk exceeds 12 min — a taxi alternative is available for this leg
            </p>
          )}
          {isRideable && onBookRide && (
            rideBooking ? (
              <button
                onClick={onBookRide}
                className="mt-2 flex w-full items-center justify-between rounded-lg bg-[var(--color-line-green)]/10 px-2.5 py-1.5 text-left"
              >
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--color-line-green)]">
                  <CheckCircle2 size={13} /> Ride booked — {rideBooking.driverName}, {rideBooking.etaMinutes} min away
                </span>
                <span className="font-mono-data text-[11px] text-[var(--color-line-green)]">${rideBooking.fare}</span>
              </button>
            ) : (
              <button
                onClick={onBookRide}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--color-line-blue)] py-1.5 text-[11px] font-semibold text-white active:scale-[0.98] transition-transform"
              >
                <Car size={13} /> Book ride
              </button>
            )
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {(location?.googleMapsUrl || activity.locationId) && (
          <a
            href={
              activity.transportation
                ? mapsDirections(activity.transportation.origin, activity.transportation.destination)
                : location?.googleMapsUrl ?? mapsSearch(activity.title)
            }
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-ink)] px-3 py-1.5 text-xs font-semibold text-white active:scale-95 transition-transform"
          >
            <MapPin size={13} /> Directions
          </a>
        )}
        {activity.reservationRequired && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-line-orange)]/40 px-2.5 py-1 text-[11px] font-medium text-[var(--color-line-orange)]">
            <Ticket size={12} /> Needs reservation
          </span>
        )}
        {location?.bookingUrl && (
          <a
            href={location.bookingUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-black/10 px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink-soft)]"
          >
            Book <ExternalLink size={11} />
          </a>
        )}
        {activity.estimatedCost !== undefined && (
          <span className="ml-auto font-mono-data text-xs text-[var(--color-ink-soft)]">
            ~${activity.estimatedCost}
          </span>
        )}
      </div>

      {onStatusChange && (
        <div className="mt-3 flex gap-2 border-t border-black/5 pt-3">
          <button
            onClick={() => onStatusChange(isDone ? "planned" : "completed")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-colors ${
              isDone
                ? "bg-[var(--color-line-green)] text-white"
                : "bg-[var(--color-line-green)]/10 text-[var(--color-line-green)]"
            }`}
          >
            <Check size={14} /> {isDone ? "Completed" : "Mark complete"}
          </button>
          <button
            onClick={() => onStatusChange(isSkipped ? "planned" : "skipped")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-colors ${
              isSkipped
                ? "bg-[var(--color-line-gray)] text-white"
                : "bg-[var(--color-line-gray)]/15 text-[var(--color-ink-soft)]"
            }`}
          >
            <SkipForward size={14} /> {isSkipped ? "Skipped" : "Skip"}
          </button>
        </div>
      )}
    </div>
  );
}

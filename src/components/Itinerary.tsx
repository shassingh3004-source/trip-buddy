import { useState } from "react";
import type { ItineraryActivity, TripState } from "../types";
import { locations } from "../data/tripData";
import ActivityCard from "./ActivityCard";
import { trackColor } from "../utils/colors";
import { energyGuidance, weatherGuidance } from "../utils/logic";
import { AlertTriangle, Bed } from "lucide-react";

const DAY_LABELS: Record<number, { label: string; date: string }> = {
  1: { label: "Day 1", date: "Fri, Dec 18" },
  2: { label: "Day 2", date: "Sat, Dec 19" },
  3: { label: "Day 3", date: "Sun, Dec 20" },
};

export default function Itinerary({
  state,
  onActivityStatusChange,
  onBookRide,
}: {
  state: TripState;
  onActivityStatusChange: (id: string, status: ItineraryActivity["status"]) => void;
  onBookRide: (activityId: string) => void;
}) {
  const [day, setDay] = useState<1 | 2 | 3>(1);

  const dayActivities = state.activities
    .filter((a) => a.day === day && a.id !== "d3-fallback")
    .filter((a) => !(state.energyLevel === "tired" && a.priority === "optional"))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const weatherNote = weatherGuidance(state.weather);

  return (
    <div className="pb-28 pt-4">
      <div className="px-4">
        <h1 className="font-display text-2xl font-bold">Itinerary</h1>
        <div className="mt-3 flex gap-2">
          {[1, 2, 3].map((d) => (
            <button
              key={d}
              onClick={() => setDay(d as 1 | 2 | 3)}
              className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                day === d
                  ? "bg-[var(--color-ink)] text-white"
                  : "bg-[var(--color-paper-raised)] text-[var(--color-ink-soft)] border border-black/5"
              }`}
            >
              <div>{DAY_LABELS[d].label}</div>
              <div className={`text-[10px] font-normal ${day === d ? "text-white/70" : "text-[var(--color-ink-soft)]/60"}`}>
                {DAY_LABELS[d].date}
              </div>
            </button>
          ))}
        </div>

        {state.energyLevel === "tired" && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-[var(--color-line-orange)]/10 p-3 text-xs text-[var(--color-line-orange)]">
            <Bed size={16} className="shrink-0 mt-0.5" />
            {energyGuidance("tired")}
          </div>
        )}
        {weatherNote && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-[var(--color-line-blue)]/10 p-3 text-xs text-[var(--color-line-blue)]">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            {weatherNote}
          </div>
        )}
      </div>

      <div className="mt-5 px-4">
        <div className="relative">
          <div className="absolute left-[19px] top-2 bottom-2 w-1 rounded-full bg-black/10" />
          <div className="space-y-4">
            {dayActivities.map((activity) => {
              const color = trackColor(activity);
              const loc = activity.locationId ? locations[activity.locationId] : undefined;
              return (
                <div key={activity.id} className="relative flex gap-3">
                  <div className="relative z-10 flex w-10 shrink-0 flex-col items-center pt-1">
                    <div
                      className={`station-dot h-5 w-5 rounded-full ${
                        activity.status === "completed"
                          ? "is-completed"
                          : activity.status === "skipped"
                          ? "is-skipped"
                          : activity.status === "next"
                          ? "is-current pulse-current"
                          : ""
                      }`}
                      style={{ ["--track-color" as string]: color }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <ActivityCard
                      activity={activity}
                      location={loc}
                      onStatusChange={(s) => onActivityStatusChange(activity.id, s)}
                      rideBooking={state.rideBookings[activity.id]}
                      onBookRide={() => onBookRide(activity.id)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

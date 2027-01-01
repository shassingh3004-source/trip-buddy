import type { ItineraryActivity } from "../types";

export function trackColor(activity: ItineraryActivity): string {
  if (activity.status === "completed") return "var(--color-line-green)";
  if (activity.status === "skipped") return "var(--color-line-gray)";
  if (activity.reservationRequired) return "var(--color-line-orange)";
  if (activity.priority === "optional") return "var(--color-line-gray)";
  return "var(--color-line-blue)";
}

export function priorityBadge(priority: ItineraryActivity["priority"]) {
  switch (priority) {
    case "required":
      return { label: "Required", className: "bg-[var(--color-line-red)]/10 text-[var(--color-line-red)]" };
    case "recommended":
      return { label: "Recommended", className: "bg-[var(--color-line-blue)]/10 text-[var(--color-line-blue)]" };
    case "optional":
      return { label: "Optional", className: "bg-[var(--color-line-gray)]/15 text-[var(--color-ink-soft)]" };
  }
}

export function bookingStatusStyle(status: string) {
  switch (status) {
    case "booked":
      return { label: "Booked", className: "bg-[var(--color-line-green)]/10 text-[var(--color-line-green)]" };
    case "researching":
      return { label: "Researching", className: "bg-[var(--color-line-orange)]/10 text-[var(--color-line-orange)]" };
    case "cancelled":
      return { label: "Cancelled", className: "bg-[var(--color-line-red)]/10 text-[var(--color-line-red)]" };
    default:
      return { label: "Not started", className: "bg-[var(--color-line-gray)]/15 text-[var(--color-ink-soft)]" };
  }
}

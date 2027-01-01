import { useState } from "react";
import type { BookingItem, BookingStatus } from "../types";
import { bookingStatusStyle } from "../utils/colors";
import { ExternalLink, Lock, KeyRound, Ticket } from "lucide-react";

const STATUSES: BookingStatus[] = ["not-started", "researching", "booked", "cancelled"];

export default function BookingChecklist({
  bookings,
  onUpdate,
  onHotelCheckIn,
  onFlightCheckIn,
  hotelCheckedIn,
  outboundCheckedIn,
  returnCheckedIn,
}: {
  bookings: BookingItem[];
  onUpdate: (id: string, patch: Partial<BookingItem>) => void;
  onHotelCheckIn: () => void;
  onFlightCheckIn: (which: "outbound" | "return") => void;
  hotelCheckedIn: boolean;
  outboundCheckedIn: boolean;
  returnCheckedIn: boolean;
}) {
  const [unlockId, setUnlockId] = useState<string | null>(null);

  function requestStatusChange(b: BookingItem, status: BookingStatus) {
    if (b.protected && unlockId !== b.id) {
      setUnlockId(b.id);
      return;
    }
    onUpdate(b.id, { status });
    setUnlockId(null);
  }

  return (
    <div className="pb-28 pt-4 px-4">
      <h1 className="font-display text-2xl font-bold">Booking checklist</h1>
      <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
        {bookings.filter((b) => b.status === "booked").length} of {bookings.length} booked
      </p>

      <div className="mt-4 space-y-3">
        {bookings.map((b) => {
          const s = bookingStatusStyle(b.status);
          return (
            <div
              key={b.id}
              className={`rounded-2xl border p-4 ${
                b.protected ? "border-[var(--color-line-green)]/25 bg-[var(--color-line-green)]/[0.03]" : "border-black/5 bg-[var(--color-paper-raised)]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-bold flex items-center gap-1.5">
                    {b.protected && <Lock size={12} className="text-[var(--color-line-green)]" />}
                    {b.title}
                  </p>
                  {b.subtitle && <p className="mt-0.5 text-xs text-[var(--color-ink-soft)]">{b.subtitle}</p>}
                </div>
                {b.link && (
                  <a href={b.link} target="_blank" rel="noreferrer" className="shrink-0 rounded-full border border-black/10 p-2">
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>

              {b.protected && unlockId === b.id && (
                <p className="mt-2 rounded-lg bg-[var(--color-line-orange)]/10 px-2.5 py-1.5 text-[11px] text-[var(--color-line-orange)]">
                  This is a confirmed, protected booking. Tap the status again to confirm the change.
                </p>
              )}

              {b.id === "b-hotel" && (
                <button
                  onClick={onHotelCheckIn}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-line-blue)]/10 px-3 py-1.5 text-[11px] font-semibold text-[var(--color-line-blue)]"
                >
                  <KeyRound size={12} /> {hotelCheckedIn ? "View digital key" : "Digital check-in"}
                </button>
              )}
              {b.id === "b-flight-out" && (
                <button
                  onClick={() => onFlightCheckIn("outbound")}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-line-blue)]/10 px-3 py-1.5 text-[11px] font-semibold text-[var(--color-line-blue)]"
                >
                  <Ticket size={12} /> {outboundCheckedIn ? "View boarding pass" : "Web check-in"}
                </button>
              )}
              {b.id === "b-flight-return" && (
                <button
                  onClick={() => onFlightCheckIn("return")}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-line-blue)]/10 px-3 py-1.5 text-[11px] font-semibold text-[var(--color-line-blue)]"
                >
                  <Ticket size={12} /> {returnCheckedIn ? "View boarding pass" : "Web check-in"}
                </button>
              )}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {STATUSES.map((status) => (
                  <button
                    key={status}
                    onClick={() => requestStatusChange(b, status)}
                    className={`min-h-[36px] rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                      b.status === status ? s.className + " ring-1 ring-inset ring-current" : "bg-black/5 text-[var(--color-ink-soft)]"
                    }`}
                  >
                    {status.replace("-", " ")}
                  </button>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Confirmation #"
                  defaultValue={b.confirmationNumber ?? ""}
                  onBlur={(e) => onUpdate(b.id, { confirmationNumber: e.target.value })}
                  className="rounded-lg border border-black/10 bg-transparent px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  placeholder="Amount paid ($)"
                  defaultValue={b.amountPaid ?? ""}
                  onBlur={(e) => onUpdate(b.id, { amountPaid: Number(e.target.value) || undefined })}
                  className="rounded-lg border border-black/10 bg-transparent px-2.5 py-1.5 text-xs font-mono-data"
                />
              </div>
              <input
                type="date"
                aria-label="Cancellation deadline"
                defaultValue={b.cancellationDeadline ?? ""}
                onBlur={(e) => onUpdate(b.id, { cancellationDeadline: e.target.value })}
                className="mt-2 w-full rounded-lg border border-black/10 bg-transparent px-2.5 py-1.5 text-xs"
              />
              <textarea
                placeholder="Notes"
                defaultValue={b.notes ?? ""}
                onBlur={(e) => onUpdate(b.id, { notes: e.target.value })}
                className="mt-2 w-full rounded-lg border border-black/10 bg-transparent px-2.5 py-1.5 text-xs"
                rows={2}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

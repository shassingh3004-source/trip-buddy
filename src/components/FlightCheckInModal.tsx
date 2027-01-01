import { useState } from "react";
import type { FlightInfo, FlightCheckInRecord } from "../types";
import { X, Plane, Loader2, CheckCircle2 } from "lucide-react";
import { formatTime } from "../utils/logic";

const GATES = ["B12", "C4", "A21", "D8", "B27", "C15"];
const GROUPS = ["1", "2", "3", "4"];

export default function FlightCheckInModal({
  flight,
  existing,
  onConfirm,
  onClose,
}: {
  flight: FlightInfo;
  existing: FlightCheckInRecord | null;
  onConfirm: (record: FlightCheckInRecord) => void;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<"start" | "checking" | "done">(existing ? "done" : "start");
  const [record, setRecord] = useState<FlightCheckInRecord | null>(existing);

  function checkIn() {
    setStage("checking");
    window.setTimeout(() => {
      const newRecord: FlightCheckInRecord = {
        seat: flight.seats?.[0] ?? "12A",
        gate: GATES[Math.floor(Math.random() * GATES.length)],
        boardingGroup: GROUPS[Math.floor(Math.random() * GROUPS.length)],
        confirmationCode: `DEMO-BP-${Math.floor(1000 + Math.random() * 8999)}`,
        checkedInAt: new Date().toISOString(),
      };
      setRecord(newRecord);
      setStage("done");
      onConfirm(newRecord);
    }, 1200);
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40" onClick={onClose}>
      <div
        className="max-h-[90vh] overflow-y-auto rounded-t-3xl bg-[var(--color-paper)] p-5 pb-[calc(env(safe-area-inset-bottom)+20px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-bold flex items-center gap-2">
            <Plane size={18} className="text-[var(--color-line-blue)]" /> Web check-in
          </p>
          <button onClick={onClose} className="rounded-full bg-black/5 p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <p className="mt-1 text-xs text-[var(--color-ink-soft)]">
          {flight.airline} {flight.flightNumber} · {flight.origin.split(" (")[1]?.replace(")", "")} → {flight.destination.split(" (")[1]?.replace(")", "")}
        </p>

        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-line-orange)]/10 px-2.5 py-1 text-[11px] font-medium text-[var(--color-line-orange)]">
          Simulated for demo — not a real boarding pass
        </div>

        {stage === "start" && (
          <button
            onClick={checkIn}
            className="mt-4 w-full rounded-2xl bg-[var(--color-ink)] py-3.5 text-sm font-bold text-white active:scale-[0.98] transition-transform"
          >
            Check in for this flight
          </button>
        )}

        {stage === "checking" && (
          <div className="mt-8 flex flex-col items-center gap-3 py-6 text-center">
            <Loader2 size={28} className="animate-spin text-[var(--color-line-blue)]" />
            <p className="text-sm font-semibold">Issuing your boarding pass…</p>
          </div>
        )}

        {stage === "done" && record && (
          <div className="mt-4">
            <div className="flex items-center gap-2 rounded-2xl bg-[var(--color-line-green)]/10 p-3">
              <CheckCircle2 size={18} className="text-[var(--color-line-green)]" />
              <p className="text-sm font-semibold text-[var(--color-line-green)]">Checked in</p>
            </div>

            <div className="mt-3 overflow-hidden rounded-2xl border border-black/10 bg-[var(--color-ink)] text-white">
              <div className="flex items-center justify-between p-4">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/50">Boarding pass (demo)</p>
                  <p className="font-display mt-1 text-lg font-bold">{flight.airline}</p>
                </div>
                <Plane size={20} className="text-[var(--color-line-yellow)]" />
              </div>
              <div className="grid grid-cols-3 gap-2 border-t border-white/10 p-4 text-center">
                <div>
                  <p className="text-[10px] text-white/50">Seat</p>
                  <p className="font-mono-data text-lg font-bold">{record.seat}</p>
                </div>
                <div>
                  <p className="text-[10px] text-white/50">Gate</p>
                  <p className="font-mono-data text-lg font-bold">{record.gate}</p>
                </div>
                <div>
                  <p className="text-[10px] text-white/50">Group</p>
                  <p className="font-mono-data text-lg font-bold">{record.boardingGroup}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 p-4 text-xs text-white/60">
                <span>Departs {formatTime(flight.departureTime)}</span>
                <span className="font-mono-data">{record.confirmationCode}</span>
              </div>
              <div
                className="h-8 w-full"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #fff 0, #fff 2px, transparent 2px, transparent 5px)",
                  opacity: 0.85,
                }}
                aria-hidden
              />
            </div>

            <button
              onClick={onClose}
              className="mt-4 w-full rounded-2xl bg-black/5 py-3 text-sm font-semibold text-[var(--color-ink-soft)]"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

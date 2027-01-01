import { useState } from "react";
import type { HotelInfo, HotelCheckInRecord } from "../types";
import { X, KeyRound, Loader2, CheckCircle2, ShieldCheck } from "lucide-react";

export default function HotelCheckInModal({
  hotel,
  existing,
  onConfirm,
  onClose,
}: {
  hotel: HotelInfo;
  existing: HotelCheckInRecord | null;
  onConfirm: (record: HotelCheckInRecord) => void;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<"start" | "checking" | "done">(existing ? "done" : "start");
  const [record, setRecord] = useState<HotelCheckInRecord | null>(existing);

  function checkIn() {
    setStage("checking");
    window.setTimeout(() => {
      const newRecord: HotelCheckInRecord = {
        roomNumber: String(400 + Math.floor(Math.random() * 500)),
        confirmationCode: `DEMO-KEY-${Math.floor(1000 + Math.random() * 8999)}`,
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
            <KeyRound size={18} className="text-[var(--color-line-blue)]" /> Digital check-in
          </p>
          <button onClick={onClose} className="rounded-full bg-black/5 p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <p className="mt-1 text-xs text-[var(--color-ink-soft)]">{hotel.name}</p>

        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-line-orange)]/10 px-2.5 py-1 text-[11px] font-medium text-[var(--color-line-orange)]">
          Simulated for demo — no real hotel key is issued
        </div>

        {stage === "start" && (
          <>
            <div className="mt-4 rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4 text-sm">
              <p className="font-semibold">{hotel.roomType}</p>
              <p className="mt-0.5 text-xs text-[var(--color-ink-soft)]">{hotel.occupancy}</p>
              <p className="mt-2 text-xs text-[var(--color-ink-soft)]">
                Check-in {hotel.checkInTime} · Check-out {hotel.checkOutTime}
              </p>
            </div>
            <button
              onClick={checkIn}
              className="mt-4 w-full rounded-2xl bg-[var(--color-ink)] py-3.5 text-sm font-bold text-white active:scale-[0.98] transition-transform"
            >
              Check in now
            </button>
          </>
        )}

        {stage === "checking" && (
          <div className="mt-8 flex flex-col items-center gap-3 py-6 text-center">
            <Loader2 size={28} className="animate-spin text-[var(--color-line-blue)]" />
            <p className="text-sm font-semibold">Preparing your room…</p>
          </div>
        )}

        {stage === "done" && record && (
          <div className="mt-4">
            <div className="flex items-center gap-2 rounded-2xl bg-[var(--color-line-green)]/10 p-3">
              <CheckCircle2 size={18} className="text-[var(--color-line-green)]" />
              <p className="text-sm font-semibold text-[var(--color-line-green)]">You're checked in</p>
            </div>
            <div className="mt-3 rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4 text-center">
              <p className="text-xs text-[var(--color-ink-soft)]">Room number</p>
              <p className="font-display mt-1 text-4xl font-bold">{record.roomNumber}</p>
              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[var(--color-ink-soft)]">
                <ShieldCheck size={12} /> Confirmation {record.confirmationCode}
              </div>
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

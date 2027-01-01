import { useState } from "react";
import type { TransportSegment, RideBookingRecord } from "../types";
import { X, Car, ShieldCheck, Loader2, CheckCircle2 } from "lucide-react";

const DRIVER_NAMES = ["Marcus J.", "Priya S.", "Diego R.", "Ana K.", "Tom W.", "Lena B."];
const VEHICLES = ["Toyota Camry (Silver)", "Honda Accord (Black)", "Hyundai Sonata (White)", "Toyota Highlander (Gray)"];

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomPlate(): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const l = () => letters[Math.floor(Math.random() * letters.length)];
  return `${l()}${l()}${l()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

type RideOption = { id: string; label: string; multiplier: number; note?: string };

export default function RideBookingModal({
  transportation,
  existing,
  onConfirm,
  onClose,
}: {
  transportation: TransportSegment;
  existing?: RideBookingRecord;
  onConfirm: (record: RideBookingRecord) => void;
  onClose: () => void;
}) {
  const options: RideOption[] = [
    { id: "standard", label: "Standard", multiplier: 1 },
    { id: "comfort", label: "Comfort", multiplier: 1.3, note: "Newer car, extra legroom" },
    ...(transportation.childSeatRequired
      ? [{ id: "car-seat", label: "Car Seat", multiplier: 1.5, note: "Includes a certified child seat" }]
      : []),
  ];

  const [selected, setSelected] = useState(options[transportation.childSeatRequired ? options.length - 1 : 0].id);
  const [stage, setStage] = useState<"choose" | "finding" | "confirmed">(existing ? "confirmed" : "choose");
  const [record, setRecord] = useState<RideBookingRecord | undefined>(existing);

  const base = (transportation.estimatedCostMinimum + transportation.estimatedCostMaximum) / 2 || 15;
  const option = options.find((o) => o.id === selected)!;
  const fare = Math.round(base * option.multiplier);

  function bookRide() {
    setStage("finding");
    window.setTimeout(() => {
      const newRecord: RideBookingRecord = {
        activityId: "",
        rideType: option.label,
        driverName: randomFrom(DRIVER_NAMES),
        vehicle: randomFrom(VEHICLES),
        plate: randomPlate(),
        etaMinutes: 3 + Math.floor(Math.random() * 6),
        fare,
        confirmationCode: `DEMO-RIDE-${Math.floor(10000 + Math.random() * 89999)}`,
        bookedAt: new Date().toISOString(),
      };
      setRecord(newRecord);
      setStage("confirmed");
      onConfirm(newRecord);
    }, 1400);
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40" onClick={onClose}>
      <div
        className="max-h-[90vh] overflow-y-auto rounded-t-3xl bg-[var(--color-paper)] p-5 pb-[calc(env(safe-area-inset-bottom)+20px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="font-display text-lg font-bold flex items-center gap-2">
              <Car size={18} className="text-[var(--color-line-blue)]" /> Book a ride
            </p>
            <p className="text-xs text-[var(--color-ink-soft)]">
              {transportation.origin} → {transportation.destination}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full bg-black/5 p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-line-orange)]/10 px-2.5 py-1 text-[11px] font-medium text-[var(--color-line-orange)]">
          Simulated booking for demo — no real ride is dispatched
        </div>

        {stage === "choose" && (
          <>
            <div className="mt-4 space-y-2">
              {options.map((o) => (
                <button
                  key={o.id}
                  onClick={() => setSelected(o.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-colors ${
                    selected === o.id
                      ? "border-[var(--color-line-blue)] bg-[var(--color-line-blue)]/[0.06]"
                      : "border-black/10 bg-[var(--color-paper-raised)]"
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold">{o.label}</p>
                    {o.note && <p className="text-[11px] text-[var(--color-ink-soft)]">{o.note}</p>}
                  </div>
                  <p className="font-mono-data text-sm font-semibold">${Math.round(base * o.multiplier)}</p>
                </button>
              ))}
            </div>

            {transportation.childSeatRequired && selected !== "car-seat" && (
              <p className="mt-2 text-[11px] text-[var(--color-line-red)]">
                A standard ride is not guaranteed to include a child seat for this leg.
              </p>
            )}

            <button
              onClick={bookRide}
              className="mt-4 w-full rounded-2xl bg-[var(--color-ink)] py-3.5 text-sm font-bold text-white active:scale-[0.98] transition-transform"
            >
              Confirm {option.label} · ${fare}
            </button>
          </>
        )}

        {stage === "finding" && (
          <div className="mt-8 flex flex-col items-center gap-3 py-6 text-center">
            <Loader2 size={28} className="animate-spin text-[var(--color-line-blue)]" />
            <p className="text-sm font-semibold">Finding your driver…</p>
            <p className="text-xs text-[var(--color-ink-soft)]">Simulated — this takes about a second</p>
          </div>
        )}

        {stage === "confirmed" && record && (
          <div className="mt-4">
            <div className="flex items-center gap-2 rounded-2xl bg-[var(--color-line-green)]/10 p-3">
              <CheckCircle2 size={18} className="text-[var(--color-line-green)]" />
              <p className="text-sm font-semibold text-[var(--color-line-green)]">Ride booked</p>
            </div>
            <div className="mt-3 rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{record.driverName}</p>
                <p className="font-mono-data text-sm text-[var(--color-ink-soft)]">{record.etaMinutes} min away</p>
              </div>
              <p className="mt-0.5 text-xs text-[var(--color-ink-soft)]">{record.vehicle} · {record.plate}</p>
              <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3 text-xs">
                <span className="text-[var(--color-ink-soft)]">{record.rideType} ride</span>
                <span className="font-mono-data font-semibold">${record.fare}</span>
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--color-ink-soft)]">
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

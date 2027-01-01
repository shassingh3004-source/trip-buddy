import { ShieldAlert } from "lucide-react";

export default function ChildSeatSafetyCard({
  confirmed,
  onToggle,
}: {
  confirmed: boolean;
  onToggle: (v: boolean) => void;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-line-orange)]/25 bg-[var(--color-line-orange)]/[0.04] p-4">
      <div className="flex items-center gap-2">
        <ShieldAlert size={16} className="text-[var(--color-line-orange)]" />
        <p className="text-sm font-semibold text-[var(--color-line-orange)]">Traveling with Maya</p>
      </div>
      <ul className="mt-2 space-y-1.5 text-xs text-[var(--color-ink-soft)]">
        <li>• A normal rideshare should not be assumed to include a child seat.</li>
        <li>• A rideshare "Car Seat" option is a special, reservation-dependent product — not a guarantee every car has one.</li>
        <li>• Check the seat type and child eligibility before booking.</li>
        <li>• Pick one plan before departure: carry your own travel booster, or prebook a licensed car service that confirms the correct seat.</li>
      </ul>
      <p className="mt-2 text-[11px] text-[var(--color-ink-soft)]/70">
        This is a planning reminder, not legal advice — verify current New York requirements and provider rules before travel.
      </p>
      <label className="mt-3 flex items-center gap-2 text-xs font-medium">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => onToggle(e.target.checked)}
          className="h-4 w-4 accent-[var(--color-line-orange)]"
        />
        Child-seat plan confirmed
      </label>
    </div>
  );
}

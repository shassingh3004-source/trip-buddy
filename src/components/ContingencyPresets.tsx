import { CloudRain, Clock, Bed, PlaneTakeoff } from "lucide-react";

export type PresetId = "flight-delayed-friday" | "rain-saturday" | "child-tired-saturday" | "late-sunday";

const PRESETS: { id: PresetId; label: string; icon: typeof CloudRain; blurb: string }[] = [
  {
    id: "flight-delayed-friday",
    label: "Flight delayed",
    icon: PlaneTakeoff,
    blurb: "Skips the NYPL interior first, then FAO Schwarz. Keeps dinner and Times Square if energy allows.",
  },
  {
    id: "rain-saturday",
    label: "Rain today",
    icon: CloudRain,
    blurb: "Keeps the ferry only if already booked and running. Trims outdoor Financial District/bridge time toward the Oculus and meals.",
  },
  {
    id: "child-tired-saturday",
    label: "Maya's tired",
    icon: Bed,
    blurb: "Taxi from the 9/11 area straight to DUMBO, view the bridge from Brooklyn Bridge Park, skip the bridge walkway.",
  },
  {
    id: "late-sunday",
    label: "Running late Sunday",
    icon: Clock,
    blurb: "Skips the optional Central Park walk, heads to the hotel for luggage, and protects the 4:00 PM departure for LGA.",
  },
];

export default function ContingencyPresets({ onApply }: { onApply: (id: PresetId) => void }) {
  const presets = PRESETS;
  return (
    <div>
      <h2 className="font-display px-1 text-sm font-bold uppercase tracking-wide text-[var(--color-ink-soft)] mb-2">
        If something goes sideways
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {presets.map(({ id, label, icon: Icon, blurb }) => (
          <button
            key={id}
            onClick={() => onApply(id)}
            title={blurb}
            className="min-h-[44px] rounded-xl border border-black/5 bg-[var(--color-paper-raised)] p-3 text-left active:scale-[0.98] transition-transform"
          >
            <Icon size={16} className="text-[var(--color-line-red)]" />
            <p className="mt-1.5 text-xs font-semibold leading-tight">{label}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

import type { TripLocation } from "../types";
import { MapPin, ExternalLink } from "lucide-react";

const CATEGORY_COLOR: Record<string, string> = {
  hotel: "var(--color-line-blue)",
  airport: "var(--color-line-blue)",
  attraction: "var(--color-line-orange)",
  restaurant: "var(--color-line-red)",
  subway: "var(--color-line-gray)",
  park: "var(--color-line-green)",
};

/** Deterministic pseudo-layout so the schematic route looks the same every render. */
function seededOffset(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return (x - Math.floor(x)) * 60 - 30;
}

export default function MapView({ locations }: { locations: Record<string, TripLocation> }) {
  const sorted = Object.values(locations).sort((a, b) => (a.markerNumber ?? 0) - (b.markerNumber ?? 0));
  const rowHeight = 64;
  const svgHeight = sorted.length * rowHeight + 24;

  return (
    <div className="pb-28 pt-4 px-4">
      <h1 className="font-display text-2xl font-bold">Trip map</h1>
      <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
        A schematic route of every stop, in itinerary order — styled like a transit map, not to scale. Tap any
        stop to open real directions in Google Maps.
      </p>

      <div className="relative mt-4 overflow-hidden rounded-2xl border border-black/5 bg-[var(--color-paper-raised)] p-4">
        <svg
          className="pointer-events-none absolute inset-4"
          width="calc(100% - 32px)"
          height={svgHeight}
          viewBox={`0 0 200 ${svgHeight}`}
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d={sorted
              .map((loc, i) => {
                const x = 100 + seededOffset(loc.markerNumber ?? i);
                const y = 20 + i * rowHeight;
                return `${i === 0 ? "M" : "L"} ${x} ${y}`;
              })
              .join(" ")}
            fill="none"
            stroke="var(--color-ink)"
            strokeOpacity={0.12}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="relative" style={{ height: svgHeight }}>
          {sorted.map((loc, i) => {
            const x = 100 + seededOffset(loc.markerNumber ?? i);
            const y = 20 + i * rowHeight;
            const leftPct = (x / 200) * 100;
            const onRight = leftPct > 55;
            return (
              <a
                key={loc.id}
                href={loc.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className={`absolute flex -translate-y-1/2 items-center gap-2.5 active:scale-[0.98] transition-transform ${
                  onRight ? "flex-row-reverse" : ""
                }`}
                style={onRight ? { right: `${100 - leftPct}%`, top: y } : { left: `${leftPct}%`, top: y }}
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono-data text-xs font-bold text-white ring-4 ring-[var(--color-paper-raised)]"
                  style={{ backgroundColor: CATEGORY_COLOR[loc.category] }}
                >
                  {loc.markerNumber}
                </span>
                <div className="min-w-0 max-w-[150px] rounded-xl border border-black/5 bg-[var(--color-paper-raised)] px-2.5 py-1.5 shadow-sm">
                  <p className="truncate text-xs font-semibold">{loc.name}</p>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      <h2 className="mt-6 px-1 font-display text-sm font-bold uppercase tracking-wide text-[var(--color-ink-soft)]">
        All stops
      </h2>
      <div className="mt-2 space-y-2">
        {sorted.map((loc) => (
          <a
            key={loc.id}
            href={loc.googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl border border-black/5 bg-[var(--color-paper-raised)] p-3 active:scale-[0.99] transition-transform"
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono-data text-xs font-bold text-white"
              style={{ backgroundColor: CATEGORY_COLOR[loc.category] }}
            >
              {loc.markerNumber}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{loc.name}</p>
              <p className="truncate text-xs text-[var(--color-ink-soft)]">{loc.address}</p>
            </div>
            <MapPin size={16} className="shrink-0 text-[var(--color-ink-soft)]" />
          </a>
        ))}
      </div>

      <a
        href="https://www.google.com/maps/dir/?api=1&destination=New+York,NY&waypoints=15+West+45th+Street+New+York"
        target="_blank"
        rel="noreferrer"
        className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[var(--color-ink)] py-3 text-sm font-semibold text-white"
      >
        Open full trip route <ExternalLink size={14} />
      </a>
    </div>
  );
}

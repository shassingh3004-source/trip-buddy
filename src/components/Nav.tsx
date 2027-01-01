import { LayoutGrid, Route, ListChecks, Wallet, Map, Play } from "lucide-react";

export type View = "dashboard" | "itinerary" | "bookings" | "expenses" | "map";

const items: { id: View; label: string; icon: typeof LayoutGrid }[] = [
  { id: "dashboard", label: "Trip", icon: LayoutGrid },
  { id: "itinerary", label: "Days", icon: Route },
  { id: "bookings", label: "Bookings", icon: ListChecks },
  { id: "expenses", label: "Spend", icon: Wallet },
  { id: "map", label: "Map", icon: Map },
];

export default function Nav({
  active,
  onChange,
  onStartTripMode,
}: {
  active: View;
  onChange: (v: View) => void;
  onStartTripMode: () => void;
}) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-black/5 bg-[var(--color-paper-raised)]/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
      aria-label="Primary"
    >
      <div className="mx-auto flex max-w-md items-stretch">
        {items.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`flex flex-1 min-h-[44px] flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                isActive ? "text-[var(--color-line-blue)]" : "text-[var(--color-ink-soft)]/70"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              {label}
            </button>
          );
        })}
      </div>
      <button
        onClick={onStartTripMode}
        className="absolute -top-7 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-[var(--color-ink)] text-[var(--color-line-yellow)] shadow-lg shadow-black/20 active:scale-95 transition-transform"
        aria-label="Start Trip Mode"
      >
        <Play size={22} fill="currentColor" />
      </button>
    </nav>
  );
}

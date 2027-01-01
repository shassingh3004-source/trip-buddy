import { X, RotateCcw, Info } from "lucide-react";

export default function Settings({ onClose, onReset }: { onClose: () => void; onReset: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40" onClick={onClose}>
      <div
        className="max-h-[90vh] overflow-y-auto rounded-t-3xl bg-[var(--color-paper)] p-5 pb-[calc(env(safe-area-inset-bottom)+20px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-bold">Settings</p>
          <button onClick={onClose} className="rounded-full bg-black/5 p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-[var(--color-line-blue)]/[0.06] p-3.5 text-xs text-[var(--color-ink-soft)]">
          <Info size={15} className="mt-0.5 shrink-0 text-[var(--color-line-blue)]" />
          This is a portfolio prototype. All data lives only in this browser's local storage — there's no account,
          server, or shared backend behind it.
        </div>

        <button
          onClick={onReset}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--color-line-red)]/30 py-3 text-sm font-semibold text-[var(--color-line-red)]"
        >
          <RotateCcw size={15} /> Reset trip to demo data
        </button>
      </div>
    </div>
  );
}

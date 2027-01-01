import type { ExpenseEntry } from "../types";
import { Download } from "lucide-react";

function exportCsv(expenses: ExpenseEntry[]) {
  const header = ["Category", "Label", "Estimated low", "Estimated high", "Actual", "Paid by", "Day"];
  const rows = expenses.map((e) => [
    e.category,
    e.label,
    String(e.estimatedLow ?? e.estimatedCost),
    String(e.estimatedHigh ?? e.estimatedCost),
    e.actualCost != null ? String(e.actualCost) : "",
    e.paidBy ?? "",
    e.day ? `Day ${e.day}` : "",
  ]);
  const csv = [header, ...rows]
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "trip-buddy-expenses.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ExpenseTracker({
  expenses,
  onUpdate,
}: {
  expenses: ExpenseEntry[];
  onUpdate: (id: string, patch: Partial<ExpenseEntry>) => void;
}) {
  const byCategory = expenses.reduce<Record<string, ExpenseEntry[]>>((acc, e) => {
    (acc[e.category] ??= []).push(e);
    return acc;
  }, {});

  const total = expenses.reduce((s, e) => s + (e.actualCost ?? e.estimatedCost), 0);
  const totalLow = expenses.reduce((s, e) => s + (e.actualCost ?? e.estimatedLow ?? e.estimatedCost), 0);
  const totalHigh = expenses.reduce((s, e) => s + (e.actualCost ?? e.estimatedHigh ?? e.estimatedCost), 0);

  return (
    <div className="pb-28 pt-4 px-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Expenses</h1>
        <button
          onClick={() => exportCsv(expenses)}
          className="flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-2 text-xs font-semibold text-[var(--color-ink-soft)] min-h-[40px]"
        >
          <Download size={13} /> CSV
        </button>
      </div>

      <div className="mt-3 rounded-2xl bg-[var(--color-ink)] p-4 text-white">
        <p className="text-xs text-white/60">Running total (actual where entered, else estimate)</p>
        <p className="font-mono-data mt-1 text-3xl font-bold text-[var(--color-line-yellow)]">
          ${total.toLocaleString()}
        </p>
        <p className="mt-1 text-xs text-white/60">
          Estimate range: ${totalLow.toLocaleString()}–${totalHigh.toLocaleString()} · flight/hotel excluded until you
          enter actual amounts
        </p>
      </div>

      <div className="mt-4 space-y-4">
        {Object.entries(byCategory).map(([category, items]) => {
          const subtotal = items.reduce((s, e) => s + (e.actualCost ?? e.estimatedCost), 0);
          return (
            <div key={category}>
              <div className="flex items-center justify-between px-1">
                <h2 className="font-display text-sm font-bold uppercase tracking-wide text-[var(--color-ink-soft)]">
                  {category}
                </h2>
                <span className="font-mono-data text-sm font-semibold">${subtotal.toLocaleString()}</span>
              </div>
              <div className="mt-2 space-y-2">
                {items.map((e) => (
                  <div key={e.id} className="rounded-xl border border-black/5 bg-[var(--color-paper-raised)] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">{e.label}</p>
                      <p className="font-mono-data text-xs text-[var(--color-ink-soft)]">
                        {e.estimatedLow != null && e.estimatedHigh != null && e.estimatedLow !== e.estimatedHigh
                          ? `est. $${e.estimatedLow}–${e.estimatedHigh}`
                          : e.estimatedCost > 0
                          ? `est. $${e.estimatedCost}`
                          : "no estimate"}
                      </p>
                    </div>
                    {e.receiptNote && <p className="mt-1 text-[11px] text-[var(--color-line-orange)]">{e.receiptNote}</p>}
                    <div className="mt-2 flex gap-2">
                      <input
                        type="number"
                        placeholder="Actual cost ($)"
                        defaultValue={e.actualCost ?? ""}
                        onBlur={(ev) => onUpdate(e.id, { actualCost: Number(ev.target.value) || undefined })}
                        className="flex-1 rounded-lg border border-black/10 bg-transparent px-2.5 py-1.5 text-xs font-mono-data"
                      />
                      <input
                        type="text"
                        placeholder="Paid by"
                        defaultValue={e.paidBy ?? ""}
                        onBlur={(ev) => onUpdate(e.id, { paidBy: ev.target.value })}
                        className="flex-1 rounded-lg border border-black/10 bg-transparent px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

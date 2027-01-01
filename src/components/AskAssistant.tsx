import { useMemo, useRef, useState } from "react";
import type { TripState } from "../types";
import { X, Send, Mic, Bookmark, Loader2 } from "lucide-react";

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
  suggestedNote?: string | null;
}

const FEEDBACK_WORDS = [
  "great",
  "good",
  "loved",
  "fast",
  "slow",
  "wait",
  "line",
  "crowded",
  "table",
  "rude",
  "friendly",
  "worth it",
  "skip it",
  "would repeat",
  "terrible",
  "amazing",
];

const SCRIPTED_REPLIES: { keywords: string[]; reply: string }[] = [
  {
    keywords: ["ferry", "liberty", "statue"],
    reply:
      "If the ferry line looks long, the ticket time is entry to security, not a guaranteed departure — it's normal to wait. If it's genuinely backed up, grab a bench in Battery Park and check back in 15 minutes rather than losing your place in line.",
  },
  {
    keywords: ["rain", "raining", "wet", "umbrella"],
    reply:
      "For rain: keep the Statue of Liberty only if already booked. Swap outdoor DUMBO time for the Oculus, and shorten Central Park to a quick zoo visit or an indoor Midtown stop.",
  },
  {
    keywords: ["tired", "nap", "cranky", "meltdown"],
    reply:
      "Sounds like a good moment to cut optional stops. Head back toward the hotel, switch any long subway transfer to a ride, and keep only meals and confirmed reservations on the plan for now.",
  },
  {
    keywords: ["closed", "closure", "cancelled", "canceled"],
    reply:
      "I don't have live closure data in this demo. In the real app this would check the official site or suggest calling ahead — for now, treat any closure as unconfirmed until you check in person or online.",
  },
  {
    keywords: ["delay", "delayed", "late"],
    reply:
      "If you're running more than 45 minutes behind: keep lunch and the required stop, make anything optional skippable, and take a ride instead of the subway to make up time.",
  },
  {
    keywords: ["subway", "train", "mta"],
    reply:
      "Weekend subway service can run on modified schedules — this demo doesn't pull live MTA data, but the itinerary already plans routes with a buffer for that.",
  },
  {
    keywords: ["hungry", "lunch", "dinner", "eat", "food", "restaurant"],
    reply:
      "There's a flexible meal block in the itinerary around this time — check the Itinerary tab for the nearest option, or tell me how it went afterward and I'll save a note.",
  },
];

function generateReply(message: string): { reply: string; note: string | null } {
  const lower = message.toLowerCase();

  const isFeedback = FEEDBACK_WORDS.some((w) => lower.includes(w));
  if (isFeedback) {
    const trimmed = message.length > 90 ? message.slice(0, 87) + "…" : message;
    return {
      reply: "Got it — saved that as feedback on this stop.",
      note: trimmed,
    };
  }

  const scripted = SCRIPTED_REPLIES.find((s) => s.keywords.some((k) => lower.includes(k)));
  if (scripted) return { reply: scripted.reply, note: null };

  return {
    reply:
      "This demo assistant uses scripted responses rather than a live AI model, so it won't have a specific answer for that. Try asking about rain, a tired kid, running late, or the ferry line — or leave feedback on a place and I'll offer to save it as a note.",
    note: null,
  };
}

export default function AskAssistant({
  state,
  onSaveNote,
  onClose,
}: {
  state: TripState;
  onSaveNote: (activityId: string, note: string) => void;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetActivityId, setTargetActivityId] = useState<string>("");
  const recognitionRef = useRef<any>(null);

  const current =
    state.activities.find((a) => a.status === "next" || a.status === "in-progress") ??
    state.activities.find((a) => a.status === "planned");

  const activityOptions = useMemo(
    () =>
      [...state.activities]
        .filter((a) => a.id !== "d3-fallback")
        .sort((a, b) => a.day - b.day || a.startTime.localeCompare(b.startTime)),
    [state.activities]
  );

  const effectiveTarget = targetActivityId || current?.id || activityOptions[0]?.id || "";

  function startVoice() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice input isn't supported in this browser — type your question instead.");
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.onresult = (e: any) => setInput((prev) => (prev ? prev + " " : "") + e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  }

  function stopVoice() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setError(null);
    setMessages((m) => [...m, { role: "user", text }]);
    setLoading(true);

    window.setTimeout(() => {
      const { reply, note } = generateReply(text);
      setMessages((m) => [...m, { role: "assistant", text: reply, suggestedNote: note }]);
      setLoading(false);
    }, 500 + Math.random() * 500);
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40" onClick={onClose}>
      <div
        className="max-h-[85vh] rounded-t-3xl bg-[var(--color-paper)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-black/5 px-4 py-3">
          <div>
            <p className="font-display text-base font-bold">Ask</p>
            <p className="text-[11px] text-[var(--color-ink-soft)]">
              Simulated assistant (demo) — scripted replies, not a live AI model
            </p>
          </div>
          <button onClick={onClose} className="rounded-full bg-black/5 p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-[160px]">
          {messages.length === 0 && (
            <div className="rounded-2xl bg-[var(--color-line-blue)]/[0.06] p-3 text-xs text-[var(--color-ink-soft)]">
              Try: "The ferry line looks huge, what should we do?" or "Lunch was great, table came fast, kids loved
              it" — I'll turn feedback like that into a saved note.
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                  m.role === "user" ? "bg-[var(--color-ink)] text-white" : "bg-[var(--color-paper-raised)] border border-black/5"
                }`}
              >
                {m.text}
                {m.suggestedNote && (
                  <div className="mt-2 rounded-xl bg-[var(--color-line-orange)]/10 p-2">
                    <p className="text-[11px] text-[var(--color-line-orange)] font-medium">
                      Save as a note: "{m.suggestedNote}"
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <select
                        value={effectiveTarget}
                        onChange={(e) => setTargetActivityId(e.target.value)}
                        className="flex-1 rounded-lg border border-black/10 bg-white px-2 py-1 text-[11px]"
                      >
                        {activityOptions.map((a) => (
                          <option key={a.id} value={a.id}>
                            Day {a.day} · {a.title}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          onSaveNote(effectiveTarget, m.suggestedNote!);
                          setMessages((prev) =>
                            prev.map((mm, idx) => (idx === i ? { ...mm, suggestedNote: null } : mm))
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-line-orange)] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        <Bookmark size={12} /> Save
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[var(--color-ink-soft)]">
              <Loader2 size={14} className="animate-spin" /> Thinking…
            </div>
          )}
          {error && <div className="rounded-xl bg-[var(--color-line-red)]/10 p-2.5 text-xs text-[var(--color-line-red)]">{error}</div>}
        </div>

        <div className="flex items-center gap-2 border-t border-black/5 p-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
          <button
            onClick={listening ? stopVoice : startVoice}
            className={`shrink-0 rounded-full p-2.5 ${
              listening ? "bg-[var(--color-line-red)] text-white" : "bg-black/5 text-[var(--color-ink-soft)]"
            }`}
            aria-label="Voice input"
          >
            <Mic size={16} />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask something or leave feedback…"
            className="flex-1 rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm"
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="shrink-0 rounded-full bg-[var(--color-ink)] p-2.5 text-[var(--color-line-yellow)] disabled:opacity-40"
            aria-label="Send"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

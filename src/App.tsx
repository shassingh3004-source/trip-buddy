import { useEffect, useRef, useState } from "react";
import type {
  ItineraryActivity,
  TripState,
  RideBookingRecord,
  HotelCheckInRecord,
  FlightCheckInRecord,
} from "./types";
import { SCHEMA_VERSION } from "./types";
import {
  activities as seedActivities,
  bookings as seedBookings,
  expenses as seedExpenses,
  hotel as seedHotel,
  outboundFlight,
  returnFlight,
  locations,
} from "./data/tripData";
import { loadState, saveState, exportStateToFile, importStateFromFile } from "./utils/storage";
import Nav, { type View } from "./components/Nav";
import Dashboard from "./components/Dashboard";
import Itinerary from "./components/Itinerary";
import BookingChecklist from "./components/BookingChecklist";
import ExpenseTracker from "./components/ExpenseTracker";
import MapView from "./components/MapView";
import TripMode from "./components/TripMode";
import AskAssistant from "./components/AskAssistant";
import Settings from "./components/Settings";
import RideBookingModal from "./components/RideBookingModal";
import HotelCheckInModal from "./components/HotelCheckInModal";
import FlightCheckInModal from "./components/FlightCheckInModal";
import type { PresetId } from "./components/ContingencyPresets";
import { Download, Upload, Settings as SettingsIcon, MessageCircleQuestion, FlaskConical } from "lucide-react";

const initialState: TripState = {
  schemaVersion: SCHEMA_VERSION,
  outboundFlight,
  returnFlight,
  hotel: seedHotel,
  activities: seedActivities,
  bookings: seedBookings,
  expenses: seedExpenses,
  locations,
  energyLevel: "high",
  weather: "unknown",
  tripModeActive: false,
  childSeatPlanConfirmed: false,
  lastVerified: null,
  rideBookings: {},
  hotelCheckIn: null,
  flightCheckIns: { outbound: null, return: null },
};

export default function App() {
  const [state, setState] = useState<TripState>(() => loadState() ?? initialState);
  const [view, setView] = useState<View>("dashboard");
  const [askOpen, setAskOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rideModalActivityId, setRideModalActivityId] = useState<string | null>(null);
  const [hotelModalOpen, setHotelModalOpen] = useState(false);
  const [flightModalWhich, setFlightModalWhich] = useState<"outbound" | "return" | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  function updateActivityStatus(id: string, status: ItineraryActivity["status"]) {
    setState((s) => ({
      ...s,
      activities: s.activities.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
  }

  function addActivityNote(activityId: string, note: string) {
    setState((s) => ({
      ...s,
      activities: s.activities.map((a) => (a.id === activityId ? { ...a, notes: [...a.notes, note] } : a)),
    }));
  }

  function updateBooking(id: string, patch: Partial<TripState["bookings"][number]>) {
    setState((s) => ({
      ...s,
      bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  }

  function updateExpense(id: string, patch: Partial<TripState["expenses"][number]>) {
    setState((s) => ({
      ...s,
      expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }

  function confirmRide(record: RideBookingRecord) {
    if (!rideModalActivityId) return;
    const withActivity = { ...record, activityId: rideModalActivityId };
    setState((s) => ({ ...s, rideBookings: { ...s.rideBookings, [rideModalActivityId]: withActivity } }));
  }

  function confirmHotelCheckIn(record: HotelCheckInRecord) {
    setState((s) => ({ ...s, hotelCheckIn: record }));
  }

  function confirmFlightCheckIn(which: "outbound" | "return", record: FlightCheckInRecord) {
    setState((s) => ({ ...s, flightCheckIns: { ...s.flightCheckIns, [which]: record } }));
  }

  function applyPreset(id: PresetId) {
    setState((s) => {
      const activities = [...s.activities];
      const patch = (activityId: string, fn: (a: ItineraryActivity) => ItineraryActivity) => {
        const i = activities.findIndex((a) => a.id === activityId);
        if (i >= 0) activities[i] = fn(activities[i]);
      };
      let energyLevel = s.energyLevel;
      let weather = s.weather;

      switch (id) {
        case "flight-delayed-friday":
          patch("d1-5", (a) => ({ ...a, status: "skipped", notes: [...a.notes, "Skipped — flight-delay preset"] }));
          break;
        case "rain-saturday":
          weather = "rainy";
          break;
        case "child-tired-saturday":
          energyLevel = "tired";
          patch("d2-7", (a) => ({
            ...a,
            notes: [...a.notes, "Preset applied: ride straight to Brooklyn Bridge Park, skip the bridge walkway"],
          }));
          break;
        case "late-sunday":
          patch("d3-5", (a) => ({ ...a, status: "skipped", notes: [...a.notes, "Skipped — running-late preset"] }));
          break;
      }

      return { ...s, activities, energyLevel, weather };
    });
  }

  function resetToSeed() {
    if (!confirm("Reset the trip back to the original demo plan? This clears any edits, notes, and bookings you made in this browser.")) {
      return;
    }
    setState(initialState);
    setSettingsOpen(false);
  }

  async function handleImport(file: File) {
    try {
      const imported = await importStateFromFile(file);
      setState(imported);
    } catch (e) {
      alert(e instanceof Error ? e.message : "That file couldn't be read as trip data.");
    }
  }

  const titleMap: Record<View, string> = {
    dashboard: "New York Trip",
    itinerary: "Itinerary",
    bookings: "Bookings",
    expenses: "Expenses",
    map: "Map",
  };

  const rideModalActivity = rideModalActivityId
    ? state.activities.find((a) => a.id === rideModalActivityId)
    : undefined;

  return (
    <div className="min-h-screen bg-[var(--color-paper)]">
      <div className="flex items-center justify-center gap-1.5 bg-[var(--color-line-orange)] px-3 py-1.5 text-center text-[11px] font-semibold text-white">
        <FlaskConical size={12} /> Portfolio prototype — fictional trip, simulated bookings, no real charges
      </div>

      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-black/5 bg-[var(--color-paper)]/90 px-4 py-3 backdrop-blur">
        <p className="font-display text-sm font-bold text-[var(--color-ink-soft)]">{titleMap[view]}</p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSettingsOpen(true)}
            className="rounded-full p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--color-ink-soft)] active:scale-95"
            aria-label="Settings"
          >
            <SettingsIcon size={17} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleImport(e.target.files[0])}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-full p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--color-ink-soft)] active:scale-95"
            aria-label="Import trip data"
          >
            <Upload size={17} />
          </button>
          <button
            onClick={() => exportStateToFile(state)}
            className="rounded-full p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--color-ink-soft)] active:scale-95"
            aria-label="Export trip data"
          >
            <Download size={17} />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-md">
        {view === "dashboard" && (
          <Dashboard
            state={state}
            onEnergyChange={(e) => setState((s) => ({ ...s, energyLevel: e }))}
            onWeatherChange={(w) => setState((s) => ({ ...s, weather: w }))}
            onGo={(v) => setView(v)}
            onApplyPreset={applyPreset}
            onChildSeatConfirmToggle={(v) => setState((s) => ({ ...s, childSeatPlanConfirmed: v }))}
            onBookRide={(id) => setRideModalActivityId(id)}
            onHotelCheckIn={() => setHotelModalOpen(true)}
            onFlightCheckIn={(which) => setFlightModalWhich(which)}
          />
        )}
        {view === "itinerary" && (
          <Itinerary
            state={state}
            onActivityStatusChange={updateActivityStatus}
            onBookRide={(id) => setRideModalActivityId(id)}
          />
        )}
        {view === "bookings" && (
          <BookingChecklist
            bookings={state.bookings}
            onUpdate={updateBooking}
            onHotelCheckIn={() => setHotelModalOpen(true)}
            onFlightCheckIn={(which) => setFlightModalWhich(which)}
            hotelCheckedIn={!!state.hotelCheckIn}
            outboundCheckedIn={!!state.flightCheckIns.outbound}
            returnCheckedIn={!!state.flightCheckIns.return}
          />
        )}
        {view === "expenses" && <ExpenseTracker expenses={state.expenses} onUpdate={updateExpense} />}
        {view === "map" && <MapView locations={state.locations} />}
      </main>

      <button
        onClick={() => setAskOpen(true)}
        className="fixed bottom-24 right-4 z-30 flex items-center gap-2 rounded-full bg-[var(--color-line-blue)] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-black/20 active:scale-95 transition-transform"
      >
        <MessageCircleQuestion size={18} /> Ask
      </button>

      <Nav active={view} onChange={setView} onStartTripMode={() => setState((s) => ({ ...s, tripModeActive: true }))} />

      {state.tripModeActive && (
        <TripMode
          state={state}
          onStatusChange={updateActivityStatus}
          onEnergyChange={(e) => setState((s) => ({ ...s, energyLevel: e }))}
          onClose={() => setState((s) => ({ ...s, tripModeActive: false }))}
        />
      )}

      {askOpen && <AskAssistant state={state} onSaveNote={addActivityNote} onClose={() => setAskOpen(false)} />}

      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} onReset={resetToSeed} />}

      {rideModalActivity?.transportation && (
        <RideBookingModal
          transportation={rideModalActivity.transportation}
          existing={state.rideBookings[rideModalActivity.id]}
          onConfirm={confirmRide}
          onClose={() => setRideModalActivityId(null)}
        />
      )}

      {hotelModalOpen && (
        <HotelCheckInModal
          hotel={state.hotel}
          existing={state.hotelCheckIn}
          onConfirm={confirmHotelCheckIn}
          onClose={() => setHotelModalOpen(false)}
        />
      )}

      {flightModalWhich && (
        <FlightCheckInModal
          flight={flightModalWhich === "outbound" ? state.outboundFlight : state.returnFlight}
          existing={state.flightCheckIns[flightModalWhich]}
          onConfirm={(record) => confirmFlightCheckIn(flightModalWhich, record)}
          onClose={() => setFlightModalWhich(null)}
        />
      )}
    </div>
  );
}

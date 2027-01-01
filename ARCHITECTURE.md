# Architecture

A single-page React + TypeScript app built with Vite and styled with Tailwind CSS. There is no
backend: all data ships in the bundle and user changes are kept in the browser's
`localStorage`. See [README.md](README.md) for what is real and what is simulated.

## Layout

```
src/
  main.tsx          Mounts the app and registers the service worker
  App.tsx           Owns all trip state, view switching and modals
  types.ts          Data model and SCHEMA_VERSION
  data/tripData.ts  Fictional seed data and Google Maps URL helpers
  utils/logic.ts    Trip rules and time formatting
  utils/storage.ts  Load, save, migrate, import and export
  utils/colors.ts   Status and priority styling
  components/       Views, modals and cards
public/             Web manifest, icons and service worker (sw.js)
tests/              Vitest unit tests
```

## State and data flow

```
tripData.ts --seed--> App (useState<TripState>) <--load / save--> localStorage
                        |            ^
                   props|            |callbacks
                        v            |
                      views and modals
```

- `App.tsx` holds one `TripState` object. There is no router or state library.
- On startup it uses the saved state if there is one, otherwise the seed data.
- Every state change is written back to `localStorage`.
- Components receive data as props and report changes through callbacks. Temporary UI state
  (selected day, chat messages, modal progress) stays inside the component.

## Screens

| Part | Components |
|---|---|
| Tabs (chosen in `Nav`) | `Dashboard`, `Itinerary`, `BookingChecklist`, `ExpenseTracker`, `MapView` |
| Overlays | `TripMode`, `AskAssistant`, `Settings` |
| Simulated flows | `RideBookingModal`, `HotelCheckInModal`, `FlightCheckInModal` |
| Cards | `ActivityCard`, `ContingencyPresets`, `ChildSeatSafetyCard` |

The simulated flows wait on a timer, generate random demo details and store the result in
`TripState`. `AskAssistant` matches keywords against scripted replies and can save feedback
as a note on an activity. No request is sent to a booking service or AI model.

## Persistence

- Storage key: `nyc-trip-prototype-state-v1`.
- `migrateState` is used for both saved and imported data. It requires the `activities`,
  `bookings` and `expenses` arrays and fills defaults for most other fields.
- The header buttons export and import the whole state as JSON. The Expenses tab also exports
  a CSV. Settings resets to the seed data.

## Offline support

`public/sw.js` is network-first: it fetches from the network, caches successful and
unsuccessful GET responses alike, and falls back to the cache when the network fails.

## Known limitations

- `migrateState` does not require or validate `outboundFlight`, `returnFlight` or `hotel`, so
  an imported file without them is accepted and can break the screens that read them.
- It does not check `schemaVersion`; it stamps the current one on whatever it loads.
- Saved state takes priority over seed data, so edits to `tripData.ts` do not appear in a
  browser with saved state until you reset.
- `Itinerary`, `TripMode` and `Dashboard` read `locations` from the seed data, while `MapView`
  reads them from state.
- Some trip details are written directly into components (dates, the traveler's name, the
  4:00 PM departure warning, the full-route map link), so editing `tripData.ts` alone does not
  change them.
- Only some rules in `logic.ts` are used by the UI. `shouldSkipZoo`,
  `computeHotelDepartureTime` and `computeAirportArrivalTime` are covered by tests but not
  called by the app.

## Build and test

```bash
npm run dev      # local development server
npm run build    # type-check, then build to dist/
npm test         # unit tests for logic.ts and migrateState
npm run lint     # oxlint
```

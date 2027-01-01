# Trip Buddy — Portfolio Prototype

A fully working front-end demo of a trip-execution app: itinerary, bookings, expenses, a
schematic trip map, a simulated Uber-style ride booking flow, digital hotel check-in, and
flight web check-in — all wired to a realistic UI with **entirely fictional data**.

This is a sanitized, portfolio-safe clone of a real personal trip-planning app. Every
flight, hotel, price, confirmation number, and traveler name here is made up for
demonstration purposes. Nothing books a real ride, room, or seat, and no real API keys or
backend are required to run it.

## What's real vs. simulated

| Feature | Behavior |
|---|---|
| Itinerary, bookings, expenses, notes | Fully functional, stored in the browser's local storage |
| Directions ("Directions" buttons) | Real — opens actual Google Maps with the demo addresses |
| Trip map | A stylized, schematic route diagram (not a live map), plus real Google Maps links per stop |
| "Book ride" (Uber-style) | Simulated — picks a ride tier, "finds a driver," and shows a fake confirmation. No ride is dispatched. |
| Hotel digital check-in | Simulated — issues a fake room number and confirmation code |
| Flight web check-in | Simulated — issues a fake seat/gate/boarding group and a demo boarding pass |
| "Ask" assistant | Simulated — scripted, keyword-matched replies. Not a live AI model, no API key needed |
| Multi-device sync | Not included in this prototype (the original app used a free Supabase backend for this) |

## Run it locally

```bash
npm install
npm run dev
```

No environment variables, API keys, or backend setup needed — it's a static site.

## Deploy

Deploy the `dist/` output (after `npm run build`) to any static host — Vercel, Netlify,
GitHub Pages, etc. There's no serverless function or database to configure.

```bash
npm run build
npx vercel deploy --prod   # or drag-and-drop `dist/` onto Netlify, etc.
```

## Editing the demo data

`src/data/tripData.ts` — flights, hotel, itinerary, bookings, expenses, and locations. All
values there are fictional sample data; swap them for your own scenario as needed.

## Tech stack

- **React 19 + TypeScript + Vite** — SPA shell, single-page tab navigation
- **Tailwind CSS v4** — utility-first styling, custom design tokens themed after NYC subway
  line colors
- **lucide-react** — icon set
- **Vitest** — unit tests for the core itinerary rules (low-walking rule, Sunday-flight
  rule, hotel-departure math, schema migration/validation)
- **Browser `localStorage`** — all state persistence; JSON export/import for backup
- Zero backend, zero paid APIs, zero environment variables — deploys as a static site
  anywhere

### What was changed from the original app for this prototype

- All personal/real trip data (family name, real flights, real hotel, real confirmation
  numbers) replaced with fictional sample data
- Passcode lock removed — this version is meant to be openly viewable
- Live AI assistant (Groq-backed serverless function) replaced with a scripted, in-browser
  response engine — no API key or server function required
- Multi-device sync (Supabase) removed — this prototype is single-device only
- Added: simulated in-app booking flows for rides, hotel check-in, and flight check-in
  (the original app only deep-linked out to Google Maps/Uber)
- Added: a stylized schematic trip-map visualization

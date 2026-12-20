
# MTR Arrival Tracker

A local Next.js (App Router) web application for tracking real-time Hong Kong MTR next-train arrivals. It features a bilingual English / Traditional Chinese (`EN` / `繁中`) interface, persistent line/station selection and language preference, live service delay alerts, and an auto-refreshing arrival board for all 10 MTR lines.

## Screenshot

<img width="765" height="809" alt="螢幕截圖 2026-12-20 下午11 46 38" src="https://github.com/user-attachments/assets/f2973241-76ca-47f6-a35e-ef2d23e26a29" />

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Run Tests

```bash
npm test
```

## Architecture

- **Next.js App Router** with TypeScript and Tailwind CSS.
- **Server-side API Proxy (`app/api/mtr/route.ts`)**: Forwards requests to the official Hong Kong MTR schedule endpoint to avoid browser CORS restrictions, validates required `line` and `station` (`sta`) parameters, and caches responses in memory for 8 seconds per line/station (`X-Cache: HIT|MISS`) to stay within upstream rate limits.
- **Station Fan-out Route (`app/api/mtr/station/route.ts`)**: Queries all lines serving an interchange station in parallel while reusing the shared 8-second schedule cache.
- **Static Metadata (`lib/mtr-data.ts`)**: Generated from the official MTR lines and stations CSV (`data/mtr_lines_and_stations.csv`), providing typed line definitions, brand colors, ordered station lists, and bilingual station name lookup.
- **Client Polling & Persistence (`app/page.tsx`, `lib/i18n.ts`)**: Pure React state with native `fetch` polling every 15 seconds, bilingual UI dictionary, and `localStorage` persistence for language (`mtr-lang`) and last-selected line/station (`mtr-selection`).
- **Accessible Combobox (`components/SearchableSelect.tsx`)**: Custom keyboard- and mouse-accessible searchable combobox for line and station selection with zero extra dependencies.
- **Route Planner (`lib/route-planner.ts`, `lib/travel-time.ts`)**: Client-side Dijkstra shortest-path planner across `(station, line)` nodes. Leg ride minutes are derived by matching the same train across live `/api/mtr` responses for both leg endpoints (by `seq`, falling back to absolute arrival time `time + ttnt` within ±1 min) and taking the median positive `ttnt` difference (`2 min/hop` is last-resort fallback only); interchange walking time is set to `0 min` (no public machine-readable MTR transfer-time dataset exists); transfer and initial wait times come from live `/api/mtr` responses with per-line average headway fallbacks. All total times are estimates.

## Data Source

Real-time arrival data is provided by Hong Kong MTR / [data.gov.hk](https://data.gov.hk/) open data (`https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php`). No API key or authentication is required.

- **Service hours data**: First- and last-train times in `data/mtr-service-hours.json` are manually compiled reference times based on [MTR Service Hours](https://www.mtr.com.hk/en/customer/services/service_hours.html). Times may change; check official MTR announcements for the latest schedule.
- **Station coordinates**: Latitude/longitude coordinates in `data/mtr-coordinates.json` are derived from [QuirkyCroissant/MTR_HongKong_InfoMining](https://github.com/QuirkyCroissant/MTR_HongKong_InfoMining) (`Stations_With_Coords_And_Maps.csv`, MIT license).

## Disclaimer

This is an unofficial third-party application. Arrival times and service status are provided by Hong Kong MTR open data and are not guaranteed to be accurate.

# Tailcheck.io

**Open-access, zero-authentication aviation lookup & live ADS-B tracking hub.**

[![Next.js 16.4.6](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs)](https://nextjs.org/)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB + Mongoose 9](https://img.shields.io/badge/MongoDB-Mongoose%209.12-47A248?logo=mongodb&logoColor=white)](https://mongoosejs.com/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest 5.1](https://img.shields.io/badge/Vitest-5.1-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)
[![Playwright 1.65](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)

> **Project Status:** Currently in **production phase (`v0.0.4`)** — the public production deployment link will be live soon.

![Tailcheck.io Live Aircraft Dossier](public/images/screenshot-dark-live.jpg)

---

## Table of Contents

- [What is Tailcheck.io?](#what-is-tailcheckio)
- [Features](#features)
- [Try These Aircraft](#try-these-aircraft)
- [Architecture & How It Works](#architecture--how-it-works)
- [Codebase Guide](#codebase-guide)
- [API Reference](#api-reference)
- [Getting Started (Local Development)](#getting-started-local-development)
- [Testing & Verification](#testing--verification)
- [Deployment (Vercel & Docker)](#deployment-vercel--docker)
- [Contributing](#contributing)
- [Data Sources & Credits](#data-sources--credits)

---

## What is Tailcheck.io?

**Tailcheck.io** is an open-access web platform built for aviation enthusiasts (avgeeks), planespotters, ADS-B hobbyists, and researchers. Every feature is **100% public with zero login walls, cookies, or user accounts**.

It combines:
1. **Registration & ICAO24 Mode-S Hex Lookup** — Resolve any aircraft tail number or 6-character hex code into operator, country, manufacturer, model, ICAO type designator, and attributed spotter photography.
2. **Military & Unlisted Airframe Fallback** — When civil registries return `404` for military jets, transports, or unlisted helicopters, Tailcheck falls back to a seeded ICAO24 hex-allocation block table to identify the country and military branch.
3. **Live ADS-B Tracking & Expanded Airframe Dossier** — Plot airborne aircraft on an interactive MapLibre GL JS mini-map with live altitude, ground speed, heading, squawk, great-circle route progress, ETA, airframe age, airline tail logo, and recent flight history.

---

## Features

### v0.0.1 — Registration & ICAO24 Hex Lookup (Shipped)
- **Universal Search & Auto-Normalization:** Accepts both 6-character ICAO24 hex codes (e.g., `4010EE`, `0x4010EE`, `AE01CE`) and tail registrations (e.g., `G-EZBZ`, `VT-JRA`, `N12345`). Inputs are trimmed, uppercased, stripped of `0x`, and validated against strict allowlists (`[0-9A-F]{6}` for hex, `[A-Z0-9-]{2,12}` for registration).
- **Civil Registry Identification:** Queries `hexdb.io` server-side to resolve registration ↔ hex, airline/operator, ICAO operator code, country of registry, manufacturer, model, and ICAO type code.
- **Attributed Spotter Photography:** Fetches aircraft photos from `Planespotters.net` (hex lookup first, registration fallback) and renders every photo inside a 16:10 frame with mandatory `Photo © {photographer}` credit linking to the original Planespotters page. Falls back gracefully to a vector silhouette if no photo exists or the upstream times out.
- **Military / Unlisted Airframe Fallback:** Uses a seeded MongoDB collection (`icao_allocation_prefixes`) covering major civil and military Mode-S blocks (USAF, RAF, German Air Force, RAAF, India, etc.) to display meaningful country and military-branch metadata even when civil databases return `404`.
- **MongoDB Read-Through Cache:** Caches `found` lookups for **7 days**, `partial_hex_match` for **24 hours**, and `not_found` for **6 hours** via MongoDB TTL indexes—keeping cached responses fast and protecting free upstream API quotas.
- **Recent Lookups History:** Persists the visitor's last 6 lookups locally in `localStorage` (`tailcheck_recent`) with quick-access chips and a one-click `Clear` button.

### v0.0.2 — Live ADS-B Tracking & Airframe Dossier (Shipped — `v0.0.2`)
- **Interactive Live Mini-Map:** Dynamically loaded (`ssr: false`) MapLibre GL JS map using OpenFreeMap vector styles that automatically adapt to **Light** and **Dark** mode. Displays the rotated aircraft heading marker, origin-to-destination dashed great-circle arc, and floating monospace telemetry chips (`ALT`, `GS`, `HDG`, `SQK`).
- **Live Flight Progress & ETA:** Enriches active callsigns via `adsbdb.com` and our seeded `airports` collection to display departure/arrival ICAO & IATA codes, city names, elapsed progress percentage bar, current UTC time, and Haversine great-circle ETA.
- **15-Second Visibility-Aware Polling:** Automatically refreshes live ADS-B telemetry every 15 seconds while `document.visibilityState === "visible"`, and pauses when the tab is hidden.
- **Dedicated Live Radar Tracker (`/live`):** Unlocked in the sidebar for hex-focused live radar lookups.
- **Airframe Age & Airline Tail Logo:** Computes airframe age (`Built {year} · {age} yrs`) from ADS-B manufacture year data and pairs ICAO operator codes (`EZY`, `AIC`, `BAW`, etc.) with airline tail logos.
- **Recent Flights History:** Stores and displays up to 5 recent flight legs per hex code in MongoDB (`flight_history_caches`, 15-minute TTL).
- **Grounded / Offline Fallback:** Cleanly switches to an `ON GROUND / NO ADS-B` badge when an aircraft is not transmitting while preserving static airframe details and cached flight history.

### Shipped Modules (v0.0.3 – v0.0.4)
- **v0.0.3 — Universal Aircraft Directory & Comparison Engine (`v0.0.3`):** Searchable encyclopedia of commercial airliners, fighter jets, military aircraft, and helicopters with Airline / Air Force filters and side-by-side spec comparison.
- **v0.0.4 — Interactive 3D Aircraft Livery Viewer (`v0.0.4`):** Lazy-loaded Three.js / React Three Fiber 3D viewport with real `.glb` aircraft models and swappable airline/air-force liveries.

---

## Try These Aircraft

Once the app is running, try these lookups from the home page (`/`), `/live`, or `/aircraft/{query}`:

| Query | Type | Aircraft / Operator | What It Demonstrates |
|---|---|---|---|
| `G-EZBZ` or `4010EE` | Commercial Narrow-body | easyJet UK — Airbus A319-111 | Full civil metadata, Planespotters photo, and frequent European live ADS-B flights |
| `VT-JRA` or `8015F7` | Commercial Wide-body | Air India — Airbus A350-900 | Registration ↔ hex resolution, India registry block, international long-haul tracking |
| `40621D` | Commercial Wide-body | British Airways — Boeing 777 | Direct hex lookup & transatlantic live route telemetry |
| `AE01CE` | Military | USAF / US Military — KC-135R | `partial_hex_match` military fallback card when civil registry returns 404 |

> **Tip for seeing live airborne flights:** Major European, Middle Eastern, and Indian carriers such as **easyJet (`EZY`)**, **Ryanair (`RYR`)**, **British Airways (`BAW`)**, **Lufthansa (`DLH`)**, **Emirates (`UAE`)**, **Turkish Airlines (`THY`)**, and **Air India (`AIC`)** almost always have aircraft airborne around the clock. Look up any active registration or ICAO24 hex code from these fleets to see the live mini-map and ETA progress bar in action.

---

## Architecture & How It Works

Tailcheck.io is built as a **Next.js 16.4.6 App Router** monolith acting as both the UI layer and a **Backend-for-Frontend (BFF) Caching Proxy**. Because community aviation APIs enforce rate limits and lack uniform CORS headers, **the browser never calls upstream APIs directly**—all external requests run server-side and cache in MongoDB.

### Lookup Flow (`/aircraft/[query]` & `GET /api/v1/aircraft/lookup`)

```text
Browser
  │  1. Navigates to /aircraft/[query] (SSR) or calls GET /api/v1/aircraft/lookup?q=...
  ▼
Next.js 16 Server (Node.js Runtime)
  ├── normalizeQuery()        → Validates & classifies as "hex" or "registration" (Zod 4)
  ├── checkRateLimit()        → IP sliding-window limiter (30 req/min/IP on lookup)
  └── lookupAircraft()
        ├── 1. Check MongoDB `aircraft_caches`
        │     └── HIT → Return cached document immediately (0 upstream calls)
        └── 2. MISS → Call server-only upstream adapters (5s AbortSignal.timeout)
              ├── hexdb.io (/reg-hex?reg=... & /api/v1/aircraft/{hex})
              ├── api.planespotters.net (/pub/photos/hex/{hex} or /reg/{reg})
              └── hex-allocation.ts (MongoDB `icao_allocation_prefixes` fallback)
              → Upsert `aircraft_caches` with TTL → Return normalized response
```

### Live Tracking Flow (`GET /api/v1/aircraft/[hex]/live`)

```text
Browser (AircraftLiveDossier / /live)
  │  Polls every 15s while tab is visible
  ▼
Next.js Route Handler (/api/v1/aircraft/[hex]/live)
  ├── checkRateLimit()        → 60 req/min/IP sliding window
  └── getLiveAircraftData()
        ├── 1. adsb.lol (/v2/hex/{hex})        → Live lat, lon, alt, gs, track, squawk, callsign, year
        ├── 2. adsbdb.com (/v0/callsign/{cs})  → Origin & destination ICAO/IATA codes
        ├── 3. MongoDB `airports`              → Lat/lon/city/timezone lookup for route & Haversine ETA
        ├── 4. MongoDB `airline_assets`        → Operator tail logo & display name
        └── 5. MongoDB `flight_history_caches` → Read/upsert recent flight legs (15-min TTL)
```

---

## Codebase Guide

```text
src/
├── proxy.ts                              # Next.js 16 request boundary (security headers)
├── app/
│   ├── layout.tsx                        # Root layout, Inter + JetBrains Mono fonts, theme init
│   ├── page.tsx                          # Home page (zero-scroll split hero + search + recent lookups)
│   ├── live/page.tsx                     # Dedicated Live Radar Tracker page (/live)
│   ├── aircraft/[query]/page.tsx         # Server Component aircraft dossier page
│   └── api/v1/
│       ├── health/route.ts               # GET /api/v1/health (liveness + MongoDB ping)
│       └── aircraft/
│           ├── lookup/route.ts           # GET /api/v1/aircraft/lookup?q=...
│           └── [hex]/live/route.ts       # GET /api/v1/aircraft/[hex]/live
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx                  # Fixed top navbar + left sidebar + content frame
│   │   ├── SidebarNav.tsx                # Navigation links (v1/v2 active, v3/v4 locked badges)
│   │   └── ThemeToggle.tsx               # Light/Dark mode toggle synced with localStorage
│   └── aircraft/
│       ├── SearchBar.tsx                 # Client-side validation, normalization, submit navigation
│       ├── RecentLookups.tsx             # Client-side localStorage recent lookup chips
│       ├── RecentRecorder.tsx            # Records successful lookups into localStorage
│       ├── IdentityCard.tsx              # Registration, hex, operator, tail logo, airframe age, live pill
│       ├── PhotoCard.tsx                 # 16:10 Planespotters photo + mandatory Photo © attribution
│       ├── SpecStrip.tsx                 # 4-column technical metadata strip
│       ├── MilitaryFallbackCard.tsx      # Fallback card for partial_hex_match military/unlisted hexes
│       ├── NotFoundCard.tsx              # Empty-state card with format tips and quick examples
│       ├── AircraftLiveDossier.tsx       # Client orchestrator for 15s visibility-aware live polling
│       ├── LiveMiniMap.tsx               # MapLibre GL JS map (OpenFreeMap styles, route arc, marker)
│       ├── LiveMiniMapLoader.tsx         # next/dynamic (ssr: false) wrapper for LiveMiniMap
│       ├── LiveFlightCard.tsx            # Callsign, DEP→ARR progress bar, UTC time, ETA, telemetry grid
│       └── RecentFlightsCard.tsx         # 5-row recent flight legs table
└── lib/
    ├── env.ts                            # Zod 4 environment variable validation
    ├── rate-limit.ts                     # In-memory IP sliding-window rate limiter
    ├── recent-lookups.ts                 # localStorage helper for recent searches
    ├── utils.ts                          # Classname merge helper
    ├── db/
    │   ├── mongoose.ts                   # globalThis.__mongooseCache singleton (maxPoolSize: 10)
    │   ├── seed-prefixes.ts              # Idempotent ICAO24 country & military hex block seeder
    │   ├── seed-v2-data.ts               # Idempotent airports & airline assets seeder
    │   └── models/
    │       ├── AircraftCache.ts          # Cached lookup results + TTL index
    │       ├── IcaoAllocationPrefix.ts   # Country & military hex allocation ranges
    │       ├── Airport.ts                # Airport ICAO/IATA, coordinates, city, timezone
    │       ├── AirlineAsset.ts           # ICAO operator code → airline name & tail logo
    │       └── FlightHistoryCache.ts     # Recent flights cache per hex (15-min TTL)
    └── aviation/
        ├── normalize.ts                  # Pure query sanitizer & hex/registration classifier
        ├── hex-allocation.ts             # MongoDB hex range resolver
        ├── lookup-service.ts             # Cache-first v1 lookup orchestration
        ├── live-service.ts               # v2 live ADS-B + route + Haversine ETA orchestration
        └── adapters/
            ├── hexdb.ts                  # hexdb.io adapter (Zod 4 validated)
            ├── planespotters.ts          # api.planespotters.net adapter (User-Agent + Zod 4)
            ├── adsblol.ts                # api.adsb.lol/v2/hex adapter
            └── adsbdb.ts                 # api.adsbdb.com/v0/callsign adapter
```

---

## API Reference

All endpoints are public (no authentication required) and validate inputs/outputs with **Zod 4.6.7**.

### `GET /api/v1/health`
Checks application liveness and MongoDB connectivity.
```json
{ "ok": true, "db": "connected", "timestamp": "2026-11-28T15:00:00.000Z" }
```

### `GET /api/v1/aircraft/lookup?q={query}`
Resolves an ICAO24 hex code or tail registration. Rate-limited to **30 req/min/IP**.
- `200 OK` (`status: "found"` or `status: "partial_hex_match"`)
- `400 Bad Request` (`status: "invalid_input"`)
- `404 Not Found` (`status: "not_found"`)
- `429 Too Many Requests` (`status: "rate_limited"`)

### `GET /api/v1/aircraft/{hex}/live`
Returns live ADS-B telemetry, route origin/destination, progress %, ETA, airframe age, airline tail logo, and recent flights for a valid 6-character ICAO24 hex code. Rate-limited to **60 req/min/IP**.
- `200 OK` (`isLive: true` with `position` & `flight`, or `isLive: false` when on ground/offline)
- `400 Bad Request` (invalid 6-character hex)
- `429 Too Many Requests` (`status: "rate_limited"`)

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js** `22.12+`
- **MongoDB** (MongoDB Atlas cluster or local Docker container, e.g., `docker run -d -p 27017:27017 mongo:7`)

### 1. Clone & Install
```bash
git clone https://github.com/avgksid/tailcheck.git
cd tailcheck
npm install
```

### 2. Configure Environment Variables
Create `.env.local` in the project root:
```env
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/tailcheck
NEXT_PUBLIC_APP_URL=http://localhost:3000
UPSTREAM_TIMEOUT_MS=5000
```

### 3. Seed Reference Data
Run both idempotent seed scripts to populate ICAO24 country/military hex blocks, airports, and airline assets:
```bash
npm run db:seed
npm run db:seed:v2
```

### 4. Start the Dev Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser and verify health at [http://localhost:3000/api/v1/health](http://localhost:3000/api/v1/health).

---

## Testing & Verification

Run the full verification suite:

```bash
npm run typecheck    # TypeScript check (tsc --noEmit)
npm run lint         # ESLint check
npm run test         # Vitest unit & integration tests (56 tests)
npm run build        # Production standalone build
npm run test:e2e     # Playwright end-to-end suite (9 tests)
```

---

## Deployment (Vercel & Docker)

Tailcheck.io is configured with `output: "standalone"` in `next.config.ts` so it deploys seamlessly to **Vercel** today and can be moved to a **Node 22 Docker/VPS** setup anytime without code changes.

### Vercel Environment Variables
| Variable | Scope | Example / Notes |
|---|---|---|
| `MONGODB_URI` | Server-only | `mongodb+srv://...` (Atlas connection string) |
| `NEXT_PUBLIC_APP_URL` | Public | `https://tailcheck.io` |
| `UPSTREAM_TIMEOUT_MS` | Server-only | `5000` |

### Post-Deploy Checklist
1. Run `npm run db:seed` and `npm run db:seed:v2` against your production MongoDB Atlas database.
2. Verify `GET /api/v1/health` returns `{ "ok": true, "db": "connected" }`.
3. Test `/aircraft/G-EZBZ`, `/aircraft/4010EE`, `/aircraft/AE01CE`, and `/live` in production.

---

## Contributing

Contributions are very welcome! Tailcheck.io is currently in its **production phase**, and we'd love help expanding airport/airline coverage, improving UI polish, adding tests, or preparing upcoming v3/v4 features.

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Make your changes and verify all checks pass:
   ```bash
   npm run typecheck && npm run lint && npm run test && npm run build
   ```
4. Open a Pull Request describing what you changed and why.

> Please respect the project's core rules: keep all upstream aviation API calls server-side, never introduce login walls or auth cookies, and always preserve `Photo © {photographer}` attribution on Planespotters images.

---

## Data Sources & Credits

- **[hexdb.io](https://hexdb.io/)** — Aircraft Mode-S hex ↔ registration, type, and operator metadata
- **[Planespotters.net](https://www.planespotters.net/)** — Community aircraft photography & photographer attribution
- **[adsb.lol](https://www.adsb.lol/)** — Free community live ADS-B telemetry feed
- **[adsbdb.com](https://www.adsbdb.com/)** — Callsign origin/destination route enrichment
- **[OpenFreeMap](https://openfreemap.org/)** — Free vector basemap styles for MapLibre GL JS
- **[OurAirports](https://ourairports.com/)** — Open airport coordinate and ICAO/IATA reference data

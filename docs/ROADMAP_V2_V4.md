# Future Phases Specification — Tailcheck.io (v2 – v4)

> **Status:** Locked Roadmap. Do **not** implement these modules until v1 (`Feature i`) is shipped and tagged (`v1.0.0`). When unlocking a phase, promote its section into `docs/PRD.md`, `docs/API_SPEC.md`, `docs/DATABASE.md`, and `PROGRESS.md`.

---

## v2 — Live Aircraft Tracking & Expanded Airframe Dossier (Feature ii)

### Scope & User Goals
Track any live aircraft by its **ICAO24 hex code** on an interactive **mini-map** inside the white modular dashboard, enriched with **airframe age, aircraft type details, airline name, airline tail logo, recent/last flights, and live flight telemetry** (departure, destination, current time, ETA).

### Recommended Stack Additions (v2)
- **Live ADS-B Feed:** `adsb.lol` (`/v2/hex/{hex}`) with OpenSky Network fallback (server-side proxy only, 10–15s cache TTL).
- **Route & Callsign Enrichment:** `adsbdb.com` (`/v0/callsign/{callsign}`) + `OurAirports` airport coordinates CSV (seeded in MongoDB `airports` collection).
- **Mini-Map:** `MapLibre GL JS` (`maplibre-gl`) with a clean light/positron vector tile style matching the `#FFFFFF` / `#F8FAFC` theme, dynamically imported (`ssr: false`).

### Data & API Additions (v2)
- **Endpoint:** `GET /api/v1/aircraft/[hex]/live`
  - Returns `{ isLive, position: { lat, lon, altFt, groundSpeedKts, trackDeg, verticalRateFpm, squawk }, flight: { callsign, originIcao, originName, destinationIcao, destinationName, departureUtc, etaUtc, progressPct }, recentFlights: [...] }`.
- **MongoDB Additions:**
  - `flight_history_caches` (keyed by `icaoHex`, 15-min TTL for recent legs).
  - `airline_assets` (keyed by `operatorCode`, storing airline name + tail logo SVG/CDN URL).
  - `airports` (seeded from OurAirports for instant ICAO/IATA → lat/lon/timezone lookup).

### UI Additions (v2)
- **Mini-Map Card (`lg:col-span-7`):** Light-mode MapLibre canvas with aircraft heading icon, origin-to-destination great-circle arc, and live altitude/speed monospace chips.
- **Flight Progress Bar:** `DEP (LHR)` ───✈─── `ARR (JFK)` with local current time, elapsed time, and ETA.
- **Identity Card Upgrade:** Adds **Airframe Age** (calculated from `yearBuilt`), **Airline Tail Logo**, and **Live / On-Ground** status dot.
- **Recent Flights Table:** Compact 5-row modular table showing date, callsign, route, and duration.

### Acceptance Criteria (v2)
- **Given** a hex code of an airborne aircraft, `/aircraft/[query]` renders the live mini-map centered on the aircraft's coordinates, updates telemetry every 15s, and displays origin, destination, current time, and ETA.
- **Given** the aircraft is currently on the ground / not transmitting ADS-B, the UI hides the live progress bar cleanly and still shows the last recorded flights + static airframe dossier.

---

## v3 — Universal Aircraft Directory & Comparison Engine (Feature iii)

### Scope & User Goals
Turn Tailcheck.io into a comprehensive encyclopedia covering **all commercial airliners, fighter jets, military aircraft, and all types of helicopters**, searchable by aircraft name, filterable by **airline** and **country air force**, with a **side-by-side comparison tool** across same or different body types.

### Data & API Additions (v3)
- **MongoDB Collection (`aircraft_models`):**
  - `slug` (unique, e.g. `airbus-a350-900`, `lockheed-martin-f-35a`, `sikorsky-uh-60-black-hawk`)
  - `name`, `manufacturer`, `icaoTypeCode`
  - `category`: `'commercial' | 'fighter' | 'military_support' | 'helicopter'`
  - `bodyType`: `'narrow_body' | 'wide_body' | 'regional' | 'supersonic_fighter' | 'transport' | 'rotorcraft'`
  - `airlines`: `string[]` (e.g. `['Air India', 'Singapore Airlines']`)
  - `airForces`: `string[]` (e.g. `['Indian Air Force', 'USAF']`)
  - `specs`: `{ maxSpeedKts, cruiseSpeedKts, rangeNm, serviceCeilingFt, lengthM, wingspanOrRotorM, mtowKg, capacityOrCrew, engines, firstFlightYear }`
- **Endpoints:**
  - `GET /api/v1/catalog/aircraft?q=&category=&bodyType=&airline=&airForce=&page=1`
  - `GET /api/v1/catalog/compare?a={slugA}&b={slugB}`

### UI Additions (v3)
- **Directory Page (`/catalog`):** Search input + modular filter bar (Category tabs: All / Commercial / Fighter Jets / Military / Helicopters + Airline & Air Force filter dropdowns).
- **Comparison Page (`/compare?a=...&b=...`):**
  - Dual aircraft selector supporting **same-type** (e.g., A320neo vs. B737 MAX 8, Rafale vs. F-35A) and **cross-type** (e.g., narrow-body A321neo vs. wide-body A350-900, or fighter vs. helicopter) comparisons.
  - Visual comparison bars in Cobalt Blue (`#1D4ED8`) and Slate (`#475569`) showing percentage deltas for range, speed, wingspan/rotor diameter, MTOW, and capacity.

---

## v4 — Interactive 3D Aircraft Livery Viewer (Feature iv)

### Scope & User Goals
Provide an interactive **3D viewport** where visitors can inspect any aircraft model in a **specific airline's livery** and switch liveries to preview that airframe in **any airline's livery** (e.g., viewing an Airbus A350-900 in Air India's Vista livery, then toggling to Emirates, Lufthansa, or custom liveries).

### Recommended Stack Additions (v4)
- **3D Engine:** `three` + `@react-three/fiber` + `@react-three/drei`, strictly lazy-loaded via `next/dynamic(() => import(...), { ssr: false })` so zero WebGL JS ships on v1–v3 routes.
- **Asset Hosting:** Compressed `.glb` (Draco-compressed) airframe meshes + PBR livery texture maps hosted on S3/Cloudflare R2 CDN (never committed to Git).

### Data & API Additions (v4)
- **MongoDB Collection (`livery_assets`):**
  - `icaoTypeCode`, `modelSlug`, `meshGlbUrl`
  - `liveries`: `[{ id, airlineName, operatorCode, liveryName, baseColorTextureUrl, metallicRoughnessUrl, previewThumbUrl }]`
- **Endpoint:** `GET /api/v1/liveries/[modelSlug]`

### UI Additions (v4)
- **3D Studio Viewport (`/3d` & embedded tab on `/catalog/[slug]`):**
  - Studio-lit `#F8FAFC` white/alabaster cyclorama background with subtle ground shadow, orbit/zoom controls, and camera presets (`3/4 Hero`, `Side Profile`, `Top-Down`, `Nose`).
  - Bottom horizontal **Livery Switcher Strip** with airline badges to swap fuselage/tail textures live without reloading the 3D mesh.

---

## Infrastructure Scale-Up (Vercel → Docker / VPS)
When live-tracking polling or 3D/catalog traffic outgrows Vercel serverless limits:
1. Build using Next.js `output: 'standalone'` inside a `node:22-alpine` multi-stage `Dockerfile`.
2. Deploy behind Caddy or Nginx with automatic TLS on a VPS (Hetzner / DigitalOcean / AWS Lightsail).
3. Point to the same MongoDB Atlas cluster (or self-hosted MongoDB replica set) with zero application code changes.

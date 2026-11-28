# Product Requirements Document (PRD) — Tailcheck.io

## 1. Product Vision & Summary
**Tailcheck.io** is an open-access, zero-authentication web platform for aviation enthusiasts (avgeeks), planespotters, and researchers. Its long-term vision is a one-stop aviation hub covering **commercial airliners, fighter jets, military aircraft, and all types of helicopters**—combining registration/hex lookups, live flight tracking, aircraft comparisons, and interactive 3D airline liveries in a minimal white modular interface.

**v1–v4 Active Scope:**
- **v1 (Feature i — Shipped):** Instant **Registration & ICAO24 Mode-S Hex Lookup** backed by free community aviation APIs, a seeded MongoDB ICAO hex-allocation database for military/unlisted airframes, and a clean modular UI.
- **v2 (Feature ii — Shipped):** **Live Aircraft Tracking & Expanded Airframe Dossier** — real-time ADS-B position on an interactive MapLibre mini-map, airframe age, airline tail logo, live flight progress (origin, destination, current time, ETA), and recent/last flights history.
- **v3 (Feature iii — Shipped):** **Universal Aircraft Directory & Side-by-Side Comparison** — searchable encyclopedia covering commercial airliners, fighter jets, military aircraft, and helicopters with Airline & Country Air Force filters and same-body / cross-body comparison.
- **v4 (Feature iv — Active):** **Interactive 3D Aircraft Livery Viewer** — lazy-loaded WebGL 3D studio viewport on `/3d` with camera presets and live airline livery switching.

## 2. Target Audience & Access Model
- **Primary Users:** Avgeeks, airport planespotters, ADS-B hobbyists, and aviation researchers.
- **Authentication:** **None.** Every visitor can access all features without signing up or logging in.

## 3. Strict v1 Scope vs. Explicit Non-Goals
### In Scope (v1 — Feature i)
1. **Universal Search Bar:** Single input accepting either an ICAO24 6-character hex code (e.g., `4010EE`, `AE01CE`) or a national tail registration (e.g., `G-EZBZ`, `VT-ANI`, `N12345`) with automatic normalization and format detection.
2. **Civil & Operator Identification:** Resolve airline/operator, ICAO operator code, country of registry, manufacturer, model, and ICAO type designator via `hexdb.io`, cached in MongoDB.
3. **Attributed Aircraft Photography:** Fetch airframe photos via `Planespotters.net` public API (hex first, registration fallback) and display mandatory `Photo © {photographer}` credit linked to the Planespotters photo page.
4. **Military, Fighter & Helicopter Fallback:** When civil registries return `404` for a valid 6-character hex code, resolve the country and military/civilian allocation block from MongoDB `icao_allocation_prefixes` and render a dedicated fallback card.
5. **MongoDB Read-Through Cache:** Cache found records for 7 days and negative (`not_found`) lookups for 6 hours to keep response times fast and protect free upstream quotas.
6. **Client-Side Recent Lookups:** Store the visitor's last 6 successful lookups in `localStorage` as clickable quick-access chips.

### Explicit Non-Goals (Out of Scope)
- User accounts, login walls, or persistent server-side user profiles.

---

## 4. v1 Functional Requirements & Testable Acceptance Criteria

### FR-1: Input Normalization & Validation
- **Given** a visitor on `/` or `/aircraft/[query]`
- **When** they enter `4010ee`, `0x4010EE`, or `  g-ezbz  ` and submit
- **Then** the app trims whitespace, uppercases the string, strips any leading `0x`, classifies 6-char `[0-9A-F]{6}` as `hex` and other valid `[A-Z0-9-]{2,12}` strings as `registration`, and navigates to `/aircraft/{normalizedQuery}`.
- **Given** a visitor submits an empty string, a 1-character string, or disallowed characters (e.g., `<script>`)
- **When** validation executes
- **Then** the UI shows an inline error message below the search input and `GET /api/v1/aircraft/lookup` returns `HTTP 400` without hitting MongoDB or any upstream API.

### FR-2: Civil Aircraft Lookup (Cache-First)
- **Given** a valid registration (`G-EZBZ`) or hex (`4010EE`) not yet in MongoDB
- **When** `GET /api/v1/aircraft/lookup?q=G-EZBZ` is requested
- **Then** the server resolves registration → hex via `hexdb.io`, fetches aircraft metadata + `Planespotters.net` photo, stores a document in `aircraft_caches` with `expiresAt = now + 7 days`, and returns `HTTP 200` with `status: "found"`, `source: "upstream"`.
- **Given** the same query is requested again before `expiresAt`
- **When** `GET /api/v1/aircraft/lookup?q=G-EZBZ` is requested
- **Then** the server returns the cached MongoDB document with `source: "cache"` and makes **zero** outbound HTTP requests.

### FR-3: Planespotters Photo & Mandatory Attribution
- **Given** `Planespotters.net` returns at least one photo for the aircraft
- **When** `/aircraft/[query]` renders the Photo Card
- **Then** it displays `thumbnail_large.src` inside a 16:10 frame and renders `Photo © {photographer}` as a clickable link (`target="_blank" rel="noopener noreferrer"`) pointing to `photo.link`.
- **Given** `Planespotters.net` returns an empty `photos: []` array or times out
- **When** `/aircraft/[query]` renders the Photo Card
- **Then** the page still returns `HTTP 200` and displays a minimal vector silhouette placeholder (`No spotter photo available yet`).

### FR-4: Military & Unlisted Airframe Fallback
- **Given** a valid 6-character hex code inside a seeded military allocation block (e.g., `AE01CE`) where `hexdb.io` returns `404`
- **When** `GET /api/v1/aircraft/lookup?q=AE01CE` is requested
- **Then** the server matches `icao_allocation_prefixes`, returns `HTTP 200` with `status: "partial_hex_match"`, `isMilitary: true`, `country: "United States"`, `operator: "USAF / US Military"`, and the UI renders the **Military / Unlisted Airframe** card.

### FR-5: Unknown Registration / Unmatched Query
- **Given** a syntactically valid registration (e.g., `ZZ-99999`) that matches neither `hexdb.io` nor any hex prefix
- **When** `GET /api/v1/aircraft/lookup?q=ZZ-99999` is requested
- **Then** the server caches a `not_found` record for 6 hours, returns `HTTP 404`, and the UI displays an empty-state card with format tips and quick example links.

### FR-6: Recent Lookups & Quick Examples
- **Given** a visitor opens `/`
- **When** the home page renders
- **Then** 4 clickable sample chips are visible (commercial narrow-body, wide-body hex, US military hex, India registry hex), plus up to 6 `localStorage` recent lookups with a `Clear` button.

### FR-7: Live ADS-B Tracking & Mini-Map (v2)
- **Given** a valid 6-character ICAO24 hex code of an airborne aircraft
- **When** `/aircraft/[query]` or `/live` renders and polls `GET /api/v1/aircraft/[hex]/live`
- **Then** the UI renders the MapLibre mini-map centered on the aircraft's coordinates with its heading icon, displays live altitude, ground speed, heading, and squawk in `JetBrains Mono`, and refreshes telemetry every 15 seconds while the tab is visible.

### FR-8: Live Route Progress, Current Time & ETA (v2)
- **Given** `adsbdb.com` resolves a callsign to origin and destination airports present in `airports`
- **When** the aircraft is airborne
- **Then** the Live Flight Card displays the departure airport, destination airport, great-circle route arc on the mini-map, progress percentage bar, local current time, elapsed time, and calculated ETA.

### FR-9: Airframe Age, Airline Tail Logo & Recent Flights (v2)
- **Given** an aircraft with `yearBuilt` or `operatorCode` metadata and/or cached flight legs
- **When** `/aircraft/[query]` renders
- **Then** `IdentityCard` displays the computed airframe age (`Built {year} · {age} yrs`) and airline tail logo, and `RecentFlightsCard` displays up to 5 recent flight legs (or a clean empty state).

### FR-10: Grounded / Offline Fallback (v2)
- **Given** an aircraft that is currently on the ground or not transmitting ADS-B
- **When** `GET /api/v1/aircraft/[hex]/live` returns `isLive: false`
- **Then** the UI cleanly hides the live flight progress bar, shows an `ON GROUND / NO ADS-B` status pill, and preserves static airframe details and recent flights.

### FR-11: Universal Aircraft Directory Search & Category Filtering (v3)
- **Given** a visitor on `/catalog`
- **When** they search by aircraft name (e.g. `A350`, `Rafale`, `Apache`) or select a category tab (`All`, `Commercial`, `Fighter Jets`, `Military`, `Helicopters`)
- **Then** `GET /api/v1/catalog/aircraft` returns matching `aircraft_models` documents sorted deterministically, and the UI updates the grid without full-page reload.

### FR-12: Airline & Country Air Force Filtering (v3)
- **Given** a visitor on `/catalog`
- **When** they filter by an airline (e.g. `Air India`, `Lufthansa`) or a country air force (e.g. `USAF`, `IAF`, `RAF`)
- **Then** only aircraft operated by that airline or air force are returned and rendered.

### FR-13: Same-Body & Cross-Body Side-by-Side Comparison (v3)
- **Given** two valid aircraft slugs selected on `/compare` or via the `/catalog` `+ Compare` floating bar (e.g., `airbus-a321neo` vs `airbus-a350-900` cross-body, or `dassault-rafale` vs `lockheed-martin-f-35a` same-body)
- **When** `GET /api/v1/catalog/compare?a={slugA}&b={slugB}` is requested
- **Then** the server returns both aircraft specs plus numeric percentage deltas for range, cruise speed, max speed, wingspan/rotor diameter, length, MTOW, service ceiling, and capacity/crew, rendered with horizontal cobalt/slate comparison bars.

### FR-14: Interactive 3D Aircraft Livery Viewer & Switcher (v4)
- **Given** a visitor navigates to `/3d`
- **When** the lazy-loaded Three.js studio viewport mounts
- **Then** they can orbit/zoom the selected aircraft model, switch camera presets (`3/4 Hero`, `Side Profile`, `Top Ortho`, `Nose`), switch aircraft models, and toggle between airline/air-force liveries with live material updates and zero scene reload.

## 5. Performance & Reliability Targets (v1)
- **Cached lookup latency:** `< 200ms` p95.
- **Uncached lookup latency:** `< 2.5s` p95 (with hard `5000ms` `AbortSignal.timeout` per upstream call).
- **Graceful Degradation:** If `Planespotters.net` is slow or unreachable, aircraft metadata from `hexdb.io` MUST still render.

---

## 6. Product Roadmap (Future Phases — Locked Until v1 Ships)
*Do NOT implement these features during v1. They document the full product direction so v1 architectural seams stay compatible.*

### v2 — Live Aircraft Tracking & Expanded Airframe Dossier (Feature ii)
- Track any live aircraft by its **ICAO24 hex code** and plot its real-time position & heading on a **mini-map** inside the webapp.
- Expand the airframe detail view with **airframe age, aircraft type details, airline name, and airline tail logo**, alongside Planespotters photography.
- Display **recent / last flights history** and **current live flight details**: departure airport, destination airport, current elapsed/local time, and expected arrival time (ETA) at destination.

### v3 — Universal Aircraft Directory & Side-by-Side Comparison (Feature iii)
- Searchable catalog of **all commercial aircraft, fighter jets, military aircraft, and all types of helicopters** by aircraft name.
- Filter catalog results by **airline** and **country air force**.
- **Aircraft Comparison Tool:** Compare any two aircraft side-by-side—both within the **same body type** (e.g., A320neo vs. B737 MAX, F-35 vs. Rafale) and across **different body types** (e.g., narrow-body vs. wide-body, transport vs. fighter, helicopter vs. fixed-wing).

### v4 — Interactive 3D Aircraft Livery Viewer (Feature iv)
- Modern interactive **3D viewport** allowing visitors to inspect any aircraft model in a **specific airline's livery**.
- **Livery Switcher:** Toggle to preview the selected aircraft in **any airline's livery** (including custom/cross-airline previews).

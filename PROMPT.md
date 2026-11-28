# Tailcheck.io — Master Build Prompts (v2, v3, v4)

Drop this file in your project root alongside `AGENTS.md` and `PROGRESS.md`. Each version is split into sequential phases with verification gates and natural, human-style git commits.

---

## Auto-Pilot Runner Prompt (Chain Phases Automatically)
Use this short prompt whenever you want Antigravity (with auto-allow enabled) to automatically read `PROGRESS.md`, find the next unfinished phase in `PROMPT.md`, build it, verify it, commit it, and continue:

```text
Read AGENTS.md, PROGRESS.md, and PROMPT.md.

Find the first unchecked phase in PROGRESS.md, execute its matching phase instructions from PROMPT.md completely, run all verification checks (`npm run typecheck && npm run lint && npm run test`), update PROGRESS.md, and commit your changes with short, natural human-style git commit messages after each logical code addition.

Once that phase passes cleanly, automatically continue to the next phase in the same version until the entire version is finished, tested (`npm run build && npm run test:e2e`), tagged, and ready to push. Stop only if a real blocker or missing secret stops you.
```

---

## Commit Style Rules (Mandatory Across All Phases)
- Make **small, focused commits** after each meaningful addition (models, adapters, API route, UI card, tests)—not one giant commit at the end.
- Write **short, plain, human-sounding commit messages** (lowercase, no robotic scopes like `chore(handoff):` or `feat(v2):`).
- Good examples:
  - `unlock v2 live tracking in docs and progress`
  - `add airport and airline asset mongoose models`
  - `add adsb.lol and adsbdb live flight adapters`
  - `build live aircraft api endpoint and unit tests`
  - `add live mini-map component with maplibre`
  - `show airframe age and airline tail logo on detail card`
  - `add e2e tests for live and grounded flights`

---

# VERSION 2 — Live Aircraft Tracking, Mini-Map & Full Airframe Dossier (Feature ii)

> **Scope:** Track live aircraft by ICAO24 hex code on a mini-map, display aircraft photos + specs (age, type, airline name, tail logo), last flights, and current live flight details (departure, destination, current time, ETA). Keep v3 & v4 locked.

### Phase 5 — v2 Spec Unlock & Design Sync
```text
Read AGENTS.md, PROGRESS.md, docs/ROADMAP_V2_V4.md, docs/PRD.md, docs/DATABASE.md, docs/API_SPEC.md, docs/DESIGN.md, and docs/DECISIONS.md.

Execute Phase 5 (v2 Spec Unlock):
1. Update AGENTS.md to unlock Feature (ii) in Hard Constraint #1 (keep v3 and v4 locked).
2. Promote v2 specs from docs/ROADMAP_V2_V4.md into:
   - docs/PRD.md (Given/When/Then criteria for live hex tracking, mini-map, airframe age, tail logo, recent flights, and live origin/destination/current time/ETA)
   - docs/DATABASE.md (Airport, AirlineAsset, FlightHistoryCache schemas & TTL/indexes)
   - docs/API_SPEC.md (GET /api/v1/aircraft/[hex]/live Zod 4 contract + adsb.lol & adsbdb.com adapters)
   - docs/DESIGN.md (unlock "Live Radar Tracker" sidebar item; specify Mini-Map Card, Live Flight Progress Bar, Tail Logo + Airframe Age, and Recent Flights Table for Light & Dark themes — check StitchMCP first if a v2 screen exists)
   - docs/DECISIONS.md (ADRs for adsb.lol, adsbdb.com, OurAirports, and maplibre-gl)
   - PROGRESS.md (add Phases 5–8 checklist and update Last Session Handoff)
3. Check off Phase 5 in PROGRESS.md and commit:
   `git add -A && git commit -m "update docs and unlock v2 live tracking specs"`
```

### Phase 6 — v2 Data Models, Live ADS-B Adapters & API
```text
Execute Phase 6 (v2 Backend & Live ADS-B API):
1. Create Mongoose 9.12.3 models in `src/lib/db/models/`:
   - `Airport.ts` (icao, iata, name, city, country, lat, lon, timezone)
   - `AirlineAsset.ts` (operatorCode, name, tailLogoUrl)
   - `FlightHistoryCache.ts` (icaoHex, flights[], expiresAt with 15-min TTL index)
   - Create idempotent `src/lib/db/seed-v2-data.ts` (major airports + common airline tail logos) and run it.
   - Commit: `git add -A && git commit -m "add airport, airline asset, and flight history models"`
2. Implement server-only Zod 4.6.7 adapters (`AbortSignal.timeout(5000)`, `User-Agent: Tailcheck.io/1.0`):
   - `src/lib/aviation/adapters/adsblol.ts` (`api.adsb.lol/v2/hex/{hex}`)
   - `src/lib/aviation/adapters/adsbdb.ts` (`api.adsbdb.com/v0/callsign/{callsign}`)
   - Commit: `git add -A && git commit -m "add adsb.lol and adsbdb live flight adapters"`
3. Implement `src/lib/aviation/live-service.ts` combining live telemetry, airport coords, elapsed/ETA calculation, `FlightHistoryCache`, `AirlineAsset`, and grounded/offline fallback (`isLive: false`).
4. Build `GET /api/v1/aircraft/[hex]/live` with Zod validation and IP rate limiting (`60 req/min/IP`).
   - Commit: `git add -A && git commit -m "add live aircraft tracking api endpoint"`
5. Write Vitest 5.1 tests covering airborne telemetry, grounded fallback, ETA math, and malformed upstream responses.
6. Run `npm run typecheck && npm run lint && npm run test`, check off Phase 6 in PROGRESS.md, and commit:
   - `git add -A && git commit -m "add unit tests for live tracking service and api"`
```

### Phase 7 — v2 Modular UI (Mini-Map, Flight Dossier & E2E)
```text
Execute Phase 7 (v2 UI & E2E Tests):
1. Install `maplibre-gl` and unlock the "Live Radar Tracker" button in the left vertical sidebar (linking to `/live`), keeping v3 & v4 locked.
2. Build `src/components/aircraft/LiveMiniMap.tsx` (`'use client'`, loaded via `next/dynamic(..., { ssr: false })`) with clean light/dark map tiles, aircraft heading icon, and origin-to-destination route arc.
   - Commit: `git add -A && git commit -m "add live mini-map component with maplibre"`
3. Build `src/components/aircraft/LiveFlightCard.tsx` (departure/destination airports, progress bar, current time, ETA, live altitude/speed/heading/squawk in JetBrains Mono, plus clean grounded state).
4. Upgrade `IdentityCard` with Airframe Age and Airline Tail Logo, and add `src/components/aircraft/RecentFlightsCard.tsx` (last flights table).
   - Commit: `git add -A && git commit -m "add live flight progress, tail logo, airframe age, and recent flights ui"`
5. Wire 15-second live polling (paused when tab is hidden) into `/aircraft/[query]` and build `/live` dedicated hex tracker page.
   - Commit: `git add -A && git commit -m "connect live polling on aircraft detail and live tracker page"`
6. Write Playwright E2E tests (`e2e/live-tracking.spec.ts`) mocking `/api/v1/aircraft/[hex]/live` for airborne and grounded states.
7. Run `npm run typecheck && npm run lint && npm run test && npm run test:e2e`, check off Phase 7 in PROGRESS.md, and commit:
   - `git add -A && git commit -m "add playwright e2e tests for live tracking"`
```

### Phase 8 — v2 Hardening, Verification & Release
```text
Execute Phase 8 (v2 Hardening & Release):
1. Audit `next.config.ts` (`images.remotePatterns`, security headers), Light/Dark mode contrast, mobile responsiveness, and confirm zero client-side upstream fetches.
2. Run full gate: `npm run typecheck && npm run lint && npm run test && npm run build && npm run test:e2e`.
3. Update PROGRESS.md (mark v2 complete) and docs/DECISIONS.md with any findings.
4. Commit and tag v2:
   - `git add -A && git commit -m "polish v2 live tracking ui and finish release checks"`
   - `git tag v2.0.0`
```

---

# VERSION 3 — Universal Aircraft Directory & Side-by-Side Comparison (Feature iii)

> **Scope:** Search any aircraft by name across all commercial airliners, fighter jets, military aircraft, and helicopters; filter by airline and country air force; compare any two aircraft in the same body type or across different body types (e.g., narrow-body vs. wide-body, fighter vs. fighter). Keep v4 locked.

### Phase 9 — v3 Spec Unlock
```text
Read AGENTS.md, PROGRESS.md, docs/ROADMAP_V2_V4.md, docs/PRD.md, docs/DATABASE.md, docs/API_SPEC.md, and docs/DESIGN.md.

Execute Phase 9 (v3 Spec Unlock):
1. Update AGENTS.md to unlock Feature (iii) in Hard Constraint #1 (keep v4 locked).
2. Promote v3 specs from docs/ROADMAP_V2_V4.md into:
   - docs/PRD.md (Given/When/Then criteria for name search, commercial/fighter/military/helicopter categories, airline & country air-force filters, same-body and cross-body comparison)
   - docs/DATABASE.md (`aircraft_models` schema with category, bodyType, airlines[], airForces[], specs{}, and text/filter indexes)
   - docs/API_SPEC.md (`GET /api/v1/catalog/aircraft` and `GET /api/v1/catalog/compare?a=&b=`)
   - docs/DESIGN.md (unlock "Search & Compare" sidebar item; spec Directory filter bar, Aircraft cards, and 2-Column Side-by-Side Comparison Matrix)
   - PROGRESS.md (add Phases 9–12 checklist)
3. Check off Phase 9 in PROGRESS.md and commit:
   - `git add -A && git commit -m "update docs and unlock v3 aircraft catalog and comparison"`
```

### Phase 10 — v3 Aircraft Catalog Schema, Seed Dataset & API
```text
Execute Phase 10 (v3 Catalog Backend & API):
1. Create Mongoose 9.12.3 model `src/lib/db/models/AircraftModel.ts` (slug, name, manufacturer, icaoTypeCode, category, bodyType, airlines[], airForces[], specs{ maxSpeedKts, cruiseSpeedKts, rangeNm, serviceCeilingFt, lengthM, wingspanOrRotorM, mtowKg, capacityOrCrew, engines, firstFlightYear }, imageUrl).
2. Create idempotent `src/lib/db/seed-aircraft-catalog.ts` seeding a rich, well-verified starter dataset covering:
   - Commercial narrow-body (A320neo, A321neo, B737 MAX 8) & wide-body (A350-900, A380-800, B777-300ER, B787-9)
   - Fighter jets (F-35A, F-22 Raptor, Dassault Rafale, Su-30MKI, HAL Tejas Mk1A, Eurofighter Typhoon)
   - Military support/transport (C-17 Globemaster III, C-130J Super Hercules, A400M)
   - Helicopters (AH-64E Apache, UH-60 Black Hawk, CH-47 Chinook, Airbus H145, HAL Prachand)
   Run the seed script against MongoDB.
   - Commit: `git add -A && git commit -m "add aircraft catalog model and seed commercial, fighter, and helicopter data"`
3. Implement `src/lib/aviation/catalog-service.ts` (search by name, filter by category/bodyType/airline/airForce, pagination, and side-by-side delta calculation).
4. Build `GET /api/v1/catalog/aircraft` and `GET /api/v1/catalog/compare?a={slugA}&b={slugB}` with Zod 4 validation.
   - Commit: `git add -A && git commit -m "add aircraft catalog search and comparison api endpoints"`
5. Write Vitest 5.1 tests for filtering (airline + country air force), same-body comparison, cross-body comparison, and invalid slugs.
6. Run `npm run typecheck && npm run lint && npm run test`, check off Phase 10 in PROGRESS.md, and commit:
   - `git add -A && git commit -m "add unit tests for aircraft catalog and comparison api"`
```

### Phase 11 — v3 Directory & Comparison UI + E2E
```text
Execute Phase 11 (v3 UI & E2E Tests):
1. Unlock the "Search & Compare" button in the left vertical sidebar (linking to `/catalog`), keeping v4 locked.
2. Build `/catalog` (`src/app/catalog/page.tsx`) with:
   - Search bar by aircraft name
   - Category tabs (All / Commercial / Fighter Jets / Military / Helicopters)
   - Airline & Country Air Force filter dropdowns
   - Modular aircraft cards with quick "+ Compare" toggle (floating compare bar when 2 aircraft are selected)
   - Commit: `git add -A && git commit -m "build aircraft directory page with airline and air force filters"`
3. Build `/compare` (`src/app/compare/page.tsx`) with:
   - Dual searchable aircraft pickers (supporting both same body type and cross body type, e.g., narrow-body vs. wide-body, fighter vs. fighter)
   - Side-by-side modular spec comparison matrix with visual cobalt/slate comparison bars and percentage deltas
   - Quick comparison presets ("A321neo vs A350-900", "Rafale vs F-35A", "Apache vs Chinook")
   - Commit: `git add -A && git commit -m "build side-by-side aircraft comparison page"`
4. Write Playwright E2E tests (`e2e/catalog-compare.spec.ts`) covering name search, airline/air-force filtering, and same/cross body-type comparison.
5. Run `npm run typecheck && npm run lint && npm run test && npm run test:e2e`, check off Phase 11 in PROGRESS.md, and commit:
   - `git add -A && git commit -m "add e2e tests for aircraft catalog and comparison"`
```

### Phase 12 — v3 Hardening, Verification & Release
```text
Execute Phase 12 (v3 Hardening & Release):
1. Verify Light/Dark contrast, responsive table/comparison layout on mobile, and MongoDB query indexes.
2. Run full gate: `npm run typecheck && npm run lint && npm run test && npm run build && npm run test:e2e`.
3. Update PROGRESS.md (mark v3 complete) and docs/DECISIONS.md, then commit & tag:
   - `git add -A && git commit -m "polish v3 catalog and comparison and finish release checks"`
   - `git tag v3.0.0`
```

---

# VERSION 4 — Interactive 3D Aircraft Livery Viewer (Feature iv)

> **Scope:** View any aircraft in 3D in a specific airline's livery and switch to preview it in any airline's livery. Strict lazy-loading so WebGL/Three.js never bloats v1–v3 routes.

### Phase 13 — v4 Spec Unlock
```text
Read AGENTS.md, PROGRESS.md, docs/ROADMAP_V2_V4.md, docs/PRD.md, docs/DATABASE.md, docs/API_SPEC.md, and docs/DESIGN.md.

Execute Phase 13 (v4 Spec Unlock):
1. Update AGENTS.md to unlock Feature (iv) in Hard Constraint #1.
2. Promote v4 specs from docs/ROADMAP_V2_V4.md into docs/PRD.md, docs/DATABASE.md (`livery_assets` collection), docs/API_SPEC.md (`GET /api/v1/liveries/[modelSlug]`), docs/DESIGN.md (unlock "3D Livery Viewer" sidebar item; spec white-studio 3D viewport + camera presets + horizontal airline livery switcher), docs/DECISIONS.md (Three.js / R3F + lazy dynamic import ADR), and PROGRESS.md (Phases 13–16).
3. Check off Phase 13 in PROGRESS.md and commit:
   - `git add -A && git commit -m "update docs and unlock v4 3d livery viewer"`
```

### Phase 14 — v4 Livery Asset Schema, Seed & API
```text
Execute Phase 14 (v4 Livery Backend & API):
1. Create Mongoose 9.12.3 model `src/lib/db/models/LiveryAsset.ts` (modelSlug, icaoTypeCode, meshUrl, defaultLiveryId, liveries[{ id, airlineName, operatorCode, liveryName, primaryColor, accentColor, tailColor, textureUrl, previewUrl }]).
2. Create idempotent `src/lib/db/seed-liveries.ts` seeding starter 3D airframe configs (including Airbus A350-900 with Air India Vista livery + Emirates, Lufthansa, Singapore Airlines, British Airways, IndiGo, and USAF/IAF military liveries) and run it.
   - Commit: `git add -A && git commit -m "add livery asset model and seed airline liveries"`
3. Build `GET /api/v1/liveries` and `GET /api/v1/liveries/[modelSlug]` with Zod 4 validation and Vitest tests.
4. Run `npm run typecheck && npm run lint && npm run test`, check off Phase 14 in PROGRESS.md, and commit:
   - `git add -A && git commit -m "add 3d livery api endpoints and unit tests"`
```

### Phase 15 — v4 3D Studio Viewport & Livery Switcher UI
```text
Execute Phase 15 (v4 3D UI & E2E):
1. Install `three`, `@types/three`, `@react-three/fiber`, and `@react-three/drei`.
2. Unlock the "3D Livery Viewer" button in the left vertical sidebar (linking to `/3d`).
3. Build `src/components/viewer3d/Aircraft3DCanvas.tsx` (`'use client'`, strictly lazy-loaded with `next/dynamic(..., { ssr: false })`) supporting:
   - Loading `.glb` airframe meshes (with clean procedural/fallback 3D jet geometry when a `.glb` asset is not yet uploaded)
   - Dynamic live livery texture/material swapping without reloading the scene
   - Studio lighting matching the white/dark theme, orbit/zoom controls, and camera presets (`3/4 Hero`, `Side Profile`, `Top-Down`, `Nose`)
   - Commit: `git add -A && git commit -m "add lazy-loaded 3d aircraft viewer canvas"`
4. Build `/3d` (`src/app/3d/page.tsx`) with an aircraft model selector and bottom horizontal Airline Livery Switcher bar so visitors can view any aircraft in its own airline livery or switch to any other airline's livery.
   - Commit: `git add -A && git commit -m "build 3d livery studio page and airline switcher"`
5. Add Playwright E2E test (`e2e/livery-viewer.spec.ts`) verifying `/3d` loads, switches aircraft models, and switches airline liveries cleanly without console errors.
6. Run `npm run typecheck && npm run lint && npm run test && npm run test:e2e`, check off Phase 15 in PROGRESS.md, and commit:
   - `git add -A && git commit -m "add e2e tests for 3d livery viewer"`
```

### Phase 16 — v4 Hardening, Bundle Audit & Release
```text
Execute Phase 16 (v4 Final Release):
1. Run `npm run build` and verify Three.js chunks are isolated strictly to `/3d` (zero bundle impact on `/` or `/aircraft/[query]`).
2. Run full gate: `npm run typecheck && npm run lint && npm run test && npm run build && npm run test:e2e`.
3. Update PROGRESS.md (mark v4 complete) and docs/DECISIONS.md, then commit & tag:
   - `git add -A && git commit -m "finish v4 3d livery viewer and release checks"`
   - `git tag v4.0.0`
```

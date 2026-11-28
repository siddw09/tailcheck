# Tailcheck.io — Build Progress

## Last Session Handoff
- **Date:** 2026-11-28
- **Completed:** **Phase 12: v3 Hardening, Verification & Release (`v3.0.0`)** — **v3 (Feature iii) is complete and verified**:
  - Unlocked `Search & Compare` (`/catalog` and `/compare`) in `SidebarNav.tsx` and synced `docs/DESIGN.md` with the Stitch **Search & Compare Aircraft** screen.
  - Seeded 21 commercial, fighter, military transport, and helicopter models in `AircraftModel` + `seed-aircraft-catalog.ts`, with `GET /api/v1/catalog/aircraft` and `GET /api/v1/catalog/compare`.
  - Full verification gate passed: `npm run typecheck`, `npm run lint`, `npm run test` (`63/63` Vitest), `npm run build`, and `npm run test:e2e` (`11/11` Playwright).
- **Next Action:** Review v3 (`v3.0.0`), run `npm run db:seed:v3` against MongoDB Atlas, and unlock v4 (Phase 13) when ready.
- **Blockers:** None.

---

## v1 Vertical-Slice Roadmap (Active Scope — Feature i Only)

### Phase 1: Foundation & Database
- [x] Initialize Next.js `16.4.6` TypeScript project (`output: 'standalone'` in `next.config.ts`)
- [x] Configure Tailwind CSS v4 CSS-first `@theme` tokens (minimal white modular palette) + shadcn/ui
- [x] Implement `src/lib/env.ts` with Zod `4.6.7` env validation
- [x] Implement `src/lib/db/mongoose.ts` (`globalThis` connection cache singleton)
- [x] Create Mongoose 9 models: `AircraftCache` (with TTL index) and `IcaoAllocationPrefix` (country/military ranges)
- [x] Create idempotent seed script `src/lib/db/seed-prefixes.ts` for ICAO24 country & military hex blocks
- [x] Configure Vitest `5.1` + Playwright `1.65.1` and verify `npm run typecheck && npm run test` passes

### Phase 2: Lookup Engine & API Vertical Slice
- [x] Implement `src/lib/aviation/normalize.ts` (validate & normalize 6-char ICAO24 hex vs tail registration)
- [x] Implement `src/lib/aviation/hex-allocation.ts` (offline country & military/civilian block resolver)
- [x] Implement upstream adapters with Zod 4 response validation: `hexdb.ts`, `planespotters.ts`
- [x] Implement MongoDB read-through cache service `src/lib/aviation/lookup-service.ts`
- [x] Build `GET /api/v1/aircraft/lookup?q=...` and `GET /api/v1/health` Route Handlers
- [x] Write Vitest unit & integration tests (mocked upstream + validation edge cases)

### Phase 3: Minimal White Modular UI (v1 User Flow)
- [x] Build `/` home search page (centered search bar, quick-try example chips: commercial, military, helicopter/regional)
- [x] Build `/aircraft/[query]` detail page with modular white Bento cards:
  - Identity & Operator Card (registration, hex, airline/air force, country flag/block)
  - Airframe Photo Card (Planespotters.net image + mandatory `Photo © {photographer}` link)
  - Technical Classification Card (ICAO type code, manufacturer, category)
  - Graceful "Military / Unlisted Airframe" fallback card when civil registry returns 404
- [x] Add recent-lookups local history bar (client-side `localStorage`, zero auth)
- [x] Write Playwright E2E tests covering valid hex, valid registration, military fallback, and invalid input

### Phase 4: Hardening & Vercel Deployment
- [x] Add IP-based rate limiting in `GET /api/v1/aircraft/lookup` (or `proxy.ts`)
- [x] Verify security headers, `next/image` remotePatterns for Planespotters CDN, and Lighthouse/a11y checks
- [x] Run full `npm run build && npm run test && npm run test:e2e` and deploy to Vercel

---

## v2 Vertical-Slice Roadmap (Active Scope — Feature ii)

### Phase 5: v2 Spec Unlock & Design Sync
- [x] Update `AGENTS.md` to unlock Feature (ii) (keep v3 & v4 locked)
- [x] Promote v2 specs into `docs/PRD.md`, `docs/DATABASE.md`, `docs/API_SPEC.md`, `docs/DESIGN.md`, and `docs/DECISIONS.md`
- [x] Check StitchMCP for v2 screens and sync Light/Dark specs in `docs/DESIGN.md`

### Phase 6: v2 Data Models, Live ADS-B Adapters & API
- [x] Create Mongoose 9 models: `Airport`, `AirlineAsset`, `FlightHistoryCache` (15-min TTL)
- [x] Create and run idempotent `src/lib/db/seed-v2-data.ts`
- [x] Implement server-only Zod 4 adapters: `adsblol.ts` and `adsbdb.ts`
- [x] Implement `src/lib/aviation/live-service.ts` and `GET /api/v1/aircraft/[hex]/live` (60 req/min/IP)
- [x] Write Vitest unit & integration tests and verify `typecheck`, `lint`, `test`

### Phase 7: v2 Modular UI (Mini-Map, Flight Dossier & E2E)
- [x] Install `maplibre-gl` and unlock `Live Radar Tracker` (`/live`) in sidebar
- [x] Build `LiveMiniMap.tsx` (`ssr: false`), `LiveFlightCard.tsx`, `RecentFlightsCard.tsx`, and upgrade `IdentityCard` (airframe age + tail logo)
- [x] Wire 15s visibility-aware polling on `/aircraft/[query]` and build `/live` page
- [x] Write Playwright E2E tests (`e2e/live-tracking.spec.ts`) and verify all checks pass

### Phase 8: v2 Hardening, Verification & Release
- [x] Audit `next.config.ts`, Light/Dark contrast, mobile responsiveness, and zero client-side upstream fetches
- [x] Run full gate: `npm run typecheck && npm run lint && npm run test && npm run build && npm run test:e2e`
- [x] Update `PROGRESS.md` and `docs/DECISIONS.md`, commit, and tag `v2.0.0`

---

## v3 Vertical-Slice Roadmap (Active Scope — Feature iii)

### Phase 9: v3 Spec Unlock
- [x] Update `AGENTS.md` to unlock Feature (iii) (keep v4 locked)
- [x] Promote v3 specs into `docs/PRD.md`, `docs/DATABASE.md`, `docs/API_SPEC.md`, and `docs/DESIGN.md` (synced with Stitch Search & Compare screen)
- [x] Add Phases 9–12 checklist in `PROGRESS.md`

### Phase 10: v3 Aircraft Catalog Schema, Seed Dataset & API
- [x] Create Mongoose 9 model `src/lib/db/models/AircraftModel.ts`
- [x] Create idempotent `src/lib/db/seed-aircraft-catalog.ts` covering commercial, fighter, military transport, and helicopter models
- [x] Implement `src/lib/aviation/catalog-service.ts` + `GET /api/v1/catalog/aircraft` + `GET /api/v1/catalog/compare`
- [x] Write Vitest unit & integration tests and verify `typecheck`, `lint`, `test`

### Phase 11: v3 Directory & Comparison UI + E2E
- [x] Unlock `Search & Compare` in `SidebarNav.tsx` (linking to `/catalog`)
- [x] Build `/catalog` (`src/app/catalog/page.tsx`) with name search, category tabs, airline/air-force filters, and `+ Compare` bar
- [x] Build `/compare` (`src/app/compare/page.tsx`) with dual pickers, presets, and horizontal cobalt/slate comparison bars + % deltas
- [x] Write Playwright E2E tests (`e2e/catalog-compare.spec.ts`) and verify all checks pass

### Phase 12: v3 Hardening, Verification & Release
- [x] Verify Light/Dark contrast, mobile responsive layout, and MongoDB query indexes
- [x] Run full gate: `npm run typecheck && npm run lint && npm run test && npm run build && npm run test:e2e`
- [x] Update `PROGRESS.md` and `docs/DECISIONS.md`, commit, and tag `v3.0.0`

---

## Future Roadmap (Locked — Do Not Start Until v3 Ships)

### Phase 13: v4 Spec Unlock
- [x] Update `AGENTS.md`, `docs/PRD.md`, `docs/DATABASE.md`, `docs/API_SPEC.md`, `docs/DESIGN.md` (synced with Stitch 3D Livery Viewer), and `docs/DECISIONS.md`
- [x] Add Phases 13–16 checklist in `PROGRESS.md`

### Phase 14: v4 Livery Asset Schema, Seed & API
- [x] Create `src/lib/db/models/LiveryAsset.ts` and idempotent `src/lib/db/seed-liveries.ts`
- [x] Build `GET /api/v1/liveries` and `GET /api/v1/liveries/[modelSlug]` with Zod 4 validation and Vitest tests

### Phase 15: v4 3D Studio Viewport & Livery Switcher UI
- [ ] Install `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei` and unlock `3D Livery Viewer` in `SidebarNav.tsx`
- [ ] Build lazy-loaded `src/components/viewer3d/Aircraft3DCanvas.tsx` (`ssr: false`) with camera presets and live livery swapping
- [ ] Build `/3d` (`src/app/3d/page.tsx`) and `e2e/livery-viewer.spec.ts`

### Phase 16: v4 Hardening, Bundle Audit & Release
- [ ] Verify Three.js chunks are isolated to `/3d` and run full verification gate
- [ ] Update `PROGRESS.md`, commit, and tag `v4.0.0`

### Infrastructure Scale-Up (Optional / Traffic-Driven)
- [ ] Migrate from Vercel to Docker + VPS using Next.js `output: 'standalone'` when traffic or live-tracking polling volume justifies dedicated hosting

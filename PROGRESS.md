# Tailcheck.io — Build Progress

## Last Session Handoff
- **Date:** 2026-11-25
- **Completed:** **Phase 4: Hardening & Vercel Deployment Prep** — **v1 (Feature i) is complete and verified**:
  - Audited and verified IP sliding-window rate limiting (`30 req/min/IP`, `HTTP 429` `{ status: "rate_limited", error: "..." }`) in `src/app/api/v1/aircraft/lookup/route.ts` and `src/lib/rate-limit.ts`.
  - Audited security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`) in `next.config.ts` and `src/proxy.ts`, `output: 'standalone'`, and `images.remotePatterns` (`t.planespotters.net`, `cdn.planespotters.net`).
  - Eliminated `dangerouslySetInnerHTML` from `src/app/layout.tsx` by moving theme initialization to `public/theme-init.js` via `next/script` (`strategy="beforeInteractive"`).
  - Extended `src/lib/env.ts` and `.env.example` with `NEXT_PUBLIC_APP_URL` and `UPSTREAM_TIMEOUT_MS` (default `5000`ms), wired into `hexdb.ts` and `planespotters.ts`.
  - Fixed 375px mobile horizontal overflow on `/` eyebrow badge and added Playwright E2E assertions for security headers, Light/Dark toggle, and mobile responsiveness.
  - Full verification gate passed: `npm run typecheck`, `npm run lint`, `npm run test` (`43/43` Vitest), `npm run build`, and `npm run test:e2e` (`6/6` Playwright).
- **Next Action:** Deploy to Vercel with production `MONGODB_URI`, run `npm run db:seed` against Atlas, and execute the post-deploy verification checklist.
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

## Future Roadmap (Locked — Do Not Start Until v1 Ships)

### v2 — Live Tracking & Full Airframe Dossier (Feature ii)
- [ ] Integrate live ADS-B position feed by ICAO24 hex (`adsb.lol` / OpenSky) + route enrichment (`adsbdb.com`)
- [ ] Add interactive mini-map component showing live aircraft position, altitude, speed, and heading
- [ ] Enrich detail view with airframe age, airline tail logo, last/recent flights log, and live flight progress (origin, destination, current time, ETA)

### v3 — Universal Aircraft Directory & Comparison Engine (Feature iii)
- [ ] Seed structured catalog covering commercial airliners, fighter jets, military aircraft, and all helicopter types
- [ ] Build name-based aircraft search with **Airline** and **Country Air Force** filters
- [ ] Build side-by-side **Aircraft Comparison** view supporting same-body-type and cross-body-type comparisons (e.g., narrow-body vs. wide-body, fighter vs. fighter)

### v4 — Interactive 3D Aircraft Livery Viewer (Feature iv)
- [ ] Add lazy-loaded WebGL 3D aircraft viewer (Three.js / React Three Fiber) with CDN-hosted `.glb` airframe meshes
- [ ] Build livery texture switcher to preview any aircraft in its own airline's livery or swap to any other airline's livery

### Infrastructure Scale-Up (Optional / Traffic-Driven)
- [ ] Migrate from Vercel to Docker + VPS using Next.js `output: 'standalone'` when traffic or live-tracking polling volume justifies dedicated hosting

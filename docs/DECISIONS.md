# Architecture Decision Records (ADRs) & Anti-Pattern Log

## Architecture Decision Records

### ADR-001: Next.js 16.4.6 App Router as Full-Stack BFF (No Separate Express Backend)
- **Decision:** Use Next.js `16.4.6` Route Handlers and Server Components as a single deployable app on Vercel, with `output: 'standalone'` for future VPS migration.
- **Rejected:** Separate Express.js backend service.
- **Why:** v1 has zero WebSocket/long-lived worker needs; a single Next.js app eliminates CORS complexity, cuts cold-start hops, and deploys to Vercel in one step while staying Docker-portable via `standalone`.
- **Gotcha:** Next.js `16.4.5+` is required for Cache Components security fixes; `middleware.ts` is deprecated in favor of `proxy.ts`.

### ADR-002: Mongoose 9.12.3 with `globalThis` Connection Singleton
- **Decision:** Use Mongoose `9.12.3` with a `globalThis.__mongooseCache` singleton and MongoDB TTL indexes for read-through caching.
- **Rejected:** Raw `mongodb` driver (lacks schema/TTL ergonomics) and Prisma + MongoDB (heavier binary/cold-start overhead on Vercel).
- **Why:** Mongoose provides clean TypeScript schema models and automatic TTL document expiration.
- **Gotcha:** Never call `mongoose.disconnect()` in serverless handlers; set `bufferCommands: false` and `maxPoolSize: 10` to avoid Atlas connection exhaustion on Vercel.

### ADR-003: Zod 4.6.7 for All Runtime & Env Validation
- **Decision:** Standardize on Zod `4.6.7` for API query params, env vars, and third-party API response parsing.
- **Rejected:** Zod v3 (legacy), Valibot (smaller ecosystem with shadcn/React Hook Form).
- **Why:** Zod 4 delivers 14× faster string parsing and a 2.3× smaller core bundle.
- **Gotcha:** Zod 4 breaks v3 error customization (`invalid_type_error` / `required_error` removed in favor of unified `error`).

### ADR-004: 100% Free Community Aviation APIs + MongoDB Read-Through Cache
- **Decision:** Use `hexdb.io` (hex ↔ registration, type, owner) + `api.planespotters.net` (photos) + seeded MongoDB `IcaoAllocationPrefix` collection (country/military hex blocks).
- **Rejected:** Paid APIs (Aviationstack, SkyLink) for v1.
- **Why:** Zero monthly cost for v1 while supporting commercial, general aviation, and military country-block fallback.
- **Gotcha:** Planespotters.net requires visible `Photo © {photographer}` attribution linked to the photo page; `hexdb.io` returns `404` for many military airframes, requiring our local hex-block fallback.

### ADR-005: Minimal White Modular Theme (Tailwind CSS v4 + shadcn/ui)
- **Decision:** CSS-first Tailwind v4 `@theme` with a white (`#FFFFFF`) canvas, slate borders (`#E2E8F0`), single cobalt accent (`#1D4ED8`), and `JetBrains Mono` for aviation codes.
- **Rejected:** Dark-mode radar UI or MUI v9 (heavier runtime, Emotion overhead).

### ADR-006: Phased Roadmap Isolation (Strict Scope Locks + Extension Seams)
- **Decision:** Document v2 (Live Tracking + Mini-Map), v3 (Universal Aircraft Directory + Side-by-Side Comparison), and v4 (3D Livery Viewer) as sequential milestones with data/route extension seams (`icaoHex`, `icaoTypeCode`, `operatorCode`, `output: 'standalone'`), unlocking one version at a time.
- **Rejected:** Implementing v3/v4 ahead of schedule.
- **Why:** Prevents scope creep, keeps bundle size and cold starts fast on Vercel, and ensures each version is fully tested and tagged before moving on.

### ADR-007: v2 Live ADS-B Stack (`adsb.lol` + `adsbdb.com` + `OurAirports` + `maplibre-gl`)
- **Decision:** Use `api.adsb.lol/v2/hex/{hex}` for live ADS-B telemetry, `api.adsbdb.com/v0/callsign/{callsign}` for route enrichment, a seeded MongoDB `airports` collection (OurAirports) for coordinates/timezones, and `maplibre-gl` (`next/dynamic` `ssr: false`) for the interactive mini-map.
- **Rejected:** Paid ADS-B APIs and SSR-bundled map libraries (Leaflet/Mapbox GL requiring paid tokens).
- **Why:** `adsb.lol` and `adsbdb.com` are free, unauthenticated community APIs; MapLibre GL JS works cleanly with free Carto Positron/Dark-Matter raster/vector styles and supports both Light and Dark themes without API keys.
- **Gotcha:** Always wrap `maplibre-gl` in `'use client'` + `next/dynamic(..., { ssr: false })` and pause 15s polling when `document.hidden` is true.

### ADR-008: v3 Aircraft Catalog (`AircraftModel` + Deterministic Seed Fallback)
- **Decision:** Store the universal aircraft encyclopedia in MongoDB `aircraft_models` (`AircraftModel` with category/bodyType, `airlines[]`, `airForces[]`, and text indexes) with a fast-fail (`800ms` + 60s circuit breaker) fallback to `SEED_AIRCRAFT_MODELS` when MongoDB is unseeded or unavailable locally.
- **Why:** Ensures `/catalog` and `/compare` work at full speed in production MongoDB Atlas while keeping local development and Playwright E2E deterministic even without a running local `mongod` instance.

### ADR-009: v4 Lazy-Loaded Three.js / React Three Fiber 3D Livery Studio
- **Decision:** Use `three` + `@react-three/fiber` + `@react-three/drei` strictly inside `src/components/viewer3d/Aircraft3DCanvas.tsx` loaded via `next/dynamic(..., { ssr: false })` on `/3d`, backed by procedural multi-part 3D airframe geometry with live PBR livery material swapping (and optional `.glb` URL support).
- **Why:** Keeps WebGL/Three.js chunks completely isolated to `/3d` (zero bundle impact on `/`, `/aircraft/[query]`, `/live`, `/catalog`, `/compare`) while guaranteeing instant offline/CDN-independent rendering in both Light and Dark studio themes.
- **Decision:** Store the universal aircraft encyclopedia in MongoDB `aircraft_models` (`AircraftModel` with category/bodyType, `airlines[]`, `airForces[]`, and text indexes) with a fast-fail (`800ms` + 60s circuit breaker) fallback to `SEED_AIRCRAFT_MODELS` when MongoDB is unseeded or unavailable locally.
- **Why:** Ensures `/catalog` and `/compare` work at full speed in production MongoDB Atlas while keeping local development and Playwright E2E deterministic even without a running local `mongod` instance.

---

## Anti-Pattern & Failed Attempt Log
*Record any failed implementation attempt here immediately so future sessions do not repeat it.*

| Date | Tried | Failed Because | Do Instead |
|---|---|---|---|
| *Seeded* | `middleware.ts` in Next.js 16 | Deprecated in Next.js 16 in favor of `proxy.ts` | Use `src/proxy.ts` on Node.js runtime |
| *Seeded* | Testing `async` RSCs in Vitest | Vitest/Jest cannot render `async` Server Components | Unit-test `src/lib/` in Vitest; test RSCs in Playwright |
| *Seeded* | Closing Mongoose connection per API request | Exhausts Atlas connections & spikes Vercel latency | Reuse `globalThis.__mongooseCache` singleton |
| 2026-11-25 | `next lint` & `FlatCompat` in Next.js 16 | `next lint` removed in Next.js 16; `FlatCompat` throws circular JSON error on `eslint-config-next` | Use `"lint": "eslint ."` and import `eslint-config-next` native flat config directly |
| 2026-11-25 | `useEffect(() => setState(...))` for `localStorage`/DOM theme reads | React 19 `react-hooks/set-state-in-effect` ESLint rule rejects synchronous `setState` in `useEffect` | Use `useSyncExternalStore` with `getServerSnapshot` for `localStorage` and `html.dark` reads |
| 2026-11-25 | `next start` with `output: 'standalone'` in Playwright | Next.js 16 warns `next start` does not work with `standalone` output | Copy `.next/static` + `public` into `.next/standalone` and run `node .next/standalone/server.js` |

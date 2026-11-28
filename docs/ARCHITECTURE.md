# Architecture — Tailcheck.io

## 1. High-Level System Design (v1)
Tailcheck.io uses a **Next.js 16.4.6 App Router** monolith acting as both the UI layer and a **Backend-for-Frontend (BFF) Caching Proxy**. Because free community aviation APIs (`hexdb.io`, `planespotters.net`) enforce rate limits and lack consistent CORS headers, the browser never calls upstream APIs directly.

```
Browser (Client)
  │  GET /aircraft/[query] (RSC) or GET /api/v1/aircraft/lookup?q=...
  ▼
Next.js 16.4 Server (Node.js Runtime)
  ├── Zod 4.6.7 Input Normalization & Validation
  ├── Rate Limiter (IP sliding window)
  ├── MongoDB Read-Through Cache (Mongoose 9.12.3)
  │     ├── HIT  → Return cached AircraftCache document
  │     └── MISS → Upstream Adapters:
  │                  1. hexdb.io (/api/v1/aircraft/{hex} or /reg-hex?reg=...)
  │                  2. api.planespotters.net (/pub/photos/hex/{hex} or /reg/{reg})
  │                  3. IcaoAllocationPrefix (MongoDB local hex-block lookup)
  │                → Upsert AircraftCache (7-day TTL) → Return response
```

## 2. Directory Structure (v1)
```text
src/
├── app/
│   ├── layout.tsx                 # Root layout, fonts (Inter + JetBrains Mono), metadata
│   ├── page.tsx                   # Home search view
│   ├── aircraft/[query]/page.tsx  # Modular aircraft detail page
│   └── api/v1/
│       ├── health/route.ts        # DB + app healthcheck
│       └── aircraft/lookup/route.ts
├── components/
│   ├── ui/                        # shadcn/ui primitives (minimal white theme)
│   └── aircraft/                  # SearchBar, IdentityCard, PhotoCard, SpecCard, FallbackCard
├── lib/
│   ├── env.ts                     # Zod 4 environment variable parser
│   ├── db/
│   │   ├── mongoose.ts            # globalThis connection singleton
│   │   ├── models/                # AircraftCache.ts, IcaoAllocationPrefix.ts
│   │   └── seed-prefixes.ts       # Idempotent ICAO hex block seeder
│   └── aviation/
│       ├── normalize.ts           # Pure hex/registration classifier & sanitizer
│       ├── lookup-service.ts      # Cache-first orchestration
│       └── adapters/              # hexdb.ts, planespotters.ts
└── proxy.ts                       # Next.js 16 request boundary (security headers / rate-limit)
```

## 3. Next.js 16.4 Specific Boundaries
- **Caching:** Do NOT wrap dynamic `/api/v1/aircraft/lookup` or `/aircraft/[query]` in implicit caching; rely on MongoDB TTL caching (`7 days` for found records, `24 hours` for partial hex matches, `6 hours` for negative/not-found records).
- **`proxy.ts` over `middleware.ts`:** Use `src/proxy.ts` (Node.js runtime) for request-level headers and lightweight IP throttling.
- **Serverless Connection Pooling:** Mongoose `9.12.3` MUST use `globalThis.__mongooseCache` (`conn` + `promise`) with `maxPoolSize: 10` and `bufferCommands: false` so Vercel Functions reuse sockets without exhausting Atlas limits.

## 4. Vercel → VPS Migration Path
- `next.config.ts` sets `output: 'standalone'` from day one.
- All state lives in MongoDB Atlas (zero local filesystem writes).
- Moving to a VPS when traffic grows requires only building the standalone output in a `node:22-alpine` Docker container behind Caddy/Nginx with the same `.env` variables.

## 5. Planned Evolution & Extension Seams (v2–v4 — Do Not Pre-Build in v1)
To ensure v1 never paints future phases into a corner:
- **v2 (Live Tracking + Mini-Map + Recent Flights):** Add a server-side live ADS-B adapter (`adsb.lol` / OpenSky) + callsign route enrichment (`adsbdb.com`) behind `/api/v1/aircraft/[hex]/live` with short TTL (`10–15s` in-memory/Redis or MongoDB). Render the mini-map via a dynamically imported client component (`MapLibre GL JS` with light/minimal vector tiles) so it adds zero JS to v1 pages.
- **v3 (Aircraft Directory & Comparison):** Add `/catalog` and `/compare` App Router routes backed by a MongoDB `aircraft_models` collection covering commercial airliners, fighter jets, military aircraft, and helicopters, indexed by `category`, `bodyType`, `airlines`, and `airForces`.
- **v4 (3D Livery Viewer):** Add a lazy-loaded client component (`next/dynamic` with `ssr: false`) using Three.js / React Three Fiber loading compressed `.glb` meshes and swappable airline livery textures from object storage/CDN (e.g., Cloudflare R2) so the Next.js server bundle stays lightweight.

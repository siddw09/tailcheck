# Tailcheck.io

Open-access, zero-login aviation hub for avgeeks, planespotters, and ADS-B enthusiasts. Look up any tail registration or ICAO24 Mode-S hex, track live global air traffic on an interactive world radar, compare 195+ aircraft side by side, and inspect realistic 3D airline liveries right in the browser.

**Live Demo:** Coming soon  
**Repository:** [github.com/siddw09/tailcheck](https://github.com/siddw09/tailcheck)

---

## Key Features

- **Interactive 3D Earth Globe Hero & Live World Radar (`/`):**
  - Lazy-loaded photorealistic 3D Earth globe (`three` / `@react-three/fiber`) powered by local NASA Blue Marble / Three.js satellite textures (`earth_atmos_2048.jpg`, `earth_normal_2048.jpg`, `earth_specular_2048.jpg`, and rotating `earth_clouds_1024.png`), thin atmospheric rim, gentle drag-to-rotate (`enableZoom={false}`), and **5 miniature `/models/a320neo.glb` airliners** orbiting along faint great-circle arcs.
  - Scroll down to `#live-radar` (or `/live`, which redirects to `/`) for a unified multi-aircraft world radar feed powered by server-side `adsb.lol` aggregation, interactive MapLibre GL JS **FlightRadar24-style minimalist aircraft icons** (`#FACC15` yellow / `#F97316` orange-red selected with glowing ring, jet/GA/helicopter silhouettes rotated by live heading), route arcs, preserved zoom on aircraft click, and desktop mouse-wheel zoom locked cleanly inside the map (`overscroll-behavior: contain`).
  - Clicking any aircraft opens a zero-reroute slide-in dossier (desktop right panel / mobile bottom sheet) showing operator, tail logo, type, departure/destination airport names, ETA, altitude, speed, heading, and a **3-tier cached server-side photo pipeline** (`/api/v1/aircraft/photo` → Planespotters hex → Planespotters registration → MongoDB catalog model fallback with a `Representative {Model} photo` badge), complete with a skeleton loader and mandatory `Photo © {photographer}` attribution.
  - Instant **Tail Number & ICAO24 Mode-S Hex Lookup** (`/aircraft/[query]`) with MongoDB read-through caching and an **ICAO24 hex-allocation prefix fallback** when civil registries return `404` for military or unlisted airframes.
- **Universal Aircraft Directory & Side-by-Side Comparison (`/catalog` & `/compare`):**
  - **195 aircraft models** imported from curated CSV datasets in `data/` plus supplemental categories covering **Commercial (Narrow-Body, Wide-Body, Regional)**, **Cargo / Freighters**, **Fighter / Combat Jets**, **Developmental / Upcoming**, **Private Jets**, **Training Planes**, and **Helicopters**.
  - **180/195 real aircraft thumbnails** resolved from Wikipedia/Wikimedia (`upload.wikimedia.org` / `thumb.wikimedia.org`) with clean category SVG silhouette fallbacks for the remaining 15 models.
  - Side-by-side comparison matrix comparing CSV attributes (body type, generation/role, engines, seats, operators, status) alongside horizontal performance & dimension bars with percentage deltas.
- **Interactive 3D Aircraft Livery Viewer (`/3d`):**
  - Real glTF 2.0 `.glb` meshes loaded lazily via `next/dynamic(..., { ssr: false })` inside a studio `<Environment>` with ACES Filmic tone mapping and camera presets (`3/4 Hero`, `Side Profile`, `Top Ortho`, `Nose Head-on`), wireframe toggle, and studio lighting boost.
  - Categorized aircraft selector (`Fighter Jets`, `Narrow-Body`, `Wide-Body`, `Private Jets`, `Cargo`, `Training Planes`, `Helicopters`) displaying `JetBrains Mono` ICAO type codes.
  - **5 preloaded realistic liveries per aircraft (25 total)** across **Airbus A320neo**, **Airbus A350-900**, **Airbus A380-800**, **Boeing 777-300ER**, and **Dassault Rafale**, painted onto each airliner's real UV atlas via a procedural 2D Canvas livery painter (`liveryTexture.ts`) with glossy white fuselages, satin grey wings, cockpit masks, cabin windows, airline titles, tail artwork, and painted engine cowlings.
  - Supports automatic drop-in overrides when you place custom assets at `public/textures/<modelSlug>-<liveryId>.png` or `public/models/<modelSlug>-<liveryId>.glb`.
- **Responsive Light/Dark UI & Upcoming Roadmap:**
  - Clean neutral Light (`#FFFFFF` / `#F8FAFC`) and Dark (`#0D1117` / `#131820`) surfaces with hairline borders, responsive across desktop, tablet (`768×1024`), and mobile (`390×844`) with a solid horizontal top navbar, `44×44px` mobile hamburger drawer & theme toggle, `100dvh` viewport locks, horizontally scrollable filter/livery strips, and a portaled `ComingSoonModal` for upcoming modules: **Airport Feed**, **Wikipedia**, and **Engines Feed**.
- **Public & Server-Proxied:** Zero authentication, zero session cookies, and zero client-side upstream aviation API calls. All external requests run inside Next.js Route Handlers with Zod 4 validation, rate limiting, and security headers via `src/proxy.ts` and `next.config.ts`.

---

## Tech Stack

Exact dependency versions from [package.json](package.json):

| Layer | Package / Tool | Version |
| --- | --- | --- |
| Framework | Next.js (App Router, Turbopack, `output: 'standalone'`) | `16.4.6` |
| UI Runtime | React / React DOM | `^19.0.0` |
| Language | TypeScript | `^5.7.0` |
| Styling | Tailwind CSS / `@tailwindcss/postcss` | `^4.0.0` |
| Icons | `lucide-react` | `^1.79.0` |
| Database & ODM | MongoDB + Mongoose | `9.12.3` |
| Validation | Zod | `4.6.7` |
| Interactive Maps | MapLibre GL JS | `^6.20.0` |
| 3D Engine | Three.js / React Three Fiber / Drei | `^0.187.0` / `^9.8.2` / `^10.7.9` |
| Seed Runner | `tsx` | `^4.19.0` |
| Unit & Integration Tests | Vitest (`happy-dom`) | `5.1.0` |
| E2E Tests | Playwright | `1.65.1` |

---

## Data Sources & Attribution

- **[hexdb.io](https://hexdb.io/)** — ICAO24 hex ↔ tail registration lookup, operator, manufacturer, and aircraft type metadata (proxied server-side).
- **[Planespotters.net](https://www.planespotters.net/)** — Aircraft spotter photography API. Every image displays mandatory **`Photo © {photographer}`** attribution linking to the original photo page.
- **[adsb.lol](https://adsb.lol/)** — Live ADS-B aircraft position telemetry (`/v2/hex/{hex}`) and global multi-hub radar feeds (`/v2/point/{lat}/{lon}/{dist}`).
- **[adsbdb.com](https://www.adsbdb.com/)** — Callsign origin/destination route enrichment.
- **[OpenFreeMap](https://openfreemap.org/)** — Free vector basemap styles (`positron` light & `dark` themes) rendered with MapLibre GL JS.
- **[OurAirports](https://ourairports.com/)** — Open airport coordinates, ICAO/IATA codes, and timezone seed data.
- **Wikimedia / Wikipedia** — Aircraft catalog thumbnails hosted on `upload.wikimedia.org` / `thumb.wikimedia.org`.
- **NASA Blue Marble / Three.js Planet Textures (`public/textures/earth/`):** Public-domain Earth albedo, normal, specular, and cloud maps bundled locally for zero external hotlink dependency.
- **3D Aircraft Meshes (`public/models/`):**
  - `a320neo.glb`, `a350.glb`, `a380.glb` — `amvlab/aircraft-models` (**CC BY 4.0**)
  - `b777.glb` — `Flightradar24/fr24-3d-models` (`b773.glb`, converted to glTF 2.0 via `gltf-pipeline`, **GPL-2.0**)
  - `rafale.glb` — `olive11000/rafale-3D` (`Rafale-v1.glb`, community open-source GLB)

---

## Project Structure

```text
tailcheck/
├── data/                        # Curated CSV datasets (airliners, fighters, developmental, top airlines)
├── e2e/                         # Playwright E2E suites (desktop, mobile 390×844, tablet 768×1024)
├── public/
│   ├── images/                  # Static branding & aircraft image folder (public/images/aircraft/)
│   ├── models/                  # glTF 2.0 aircraft meshes (a320neo, a350, a380, b777, rafale)
│   ├── textures/earth/          # Local NASA Blue Marble / Three.js Earth & cloud textures
│   ├── maplibre-gl-worker.mjs   # Self-hosted MapLibre Web Worker
│   └── theme-init.js            # Pre-hydration Light/Dark theme initializer
├── src/
│   ├── proxy.ts                 # Next.js 16 proxy convention (no middleware.ts)
│   ├── app/
│   │   ├── page.tsx             # Landing page: 3D Earth globe hero + #live-radar
│   │   ├── live/page.tsx        # Redirects to /
│   │   ├── aircraft/[query]/    # Full airframe detail dossier & live tracking view
│   │   ├── catalog/page.tsx     # Universal 195-model aircraft directory
│   │   ├── compare/page.tsx     # Side-by-side aircraft comparison matrix
│   │   ├── 3d/page.tsx          # Interactive 3D aircraft livery viewer
│   │   └── api/v1/              # Server-side Route Handlers
│   │       ├── health/          # GET /api/v1/health
│   │       ├── aircraft/        # lookup, live-feed, photo, [hex]/live
│   │       ├── catalog/         # aircraft, compare
│   │       └── liveries/        # list & [modelSlug]
│   ├── components/
│   │   ├── home/                # LandingHero, RotatingGlobeHero, RotatingGlobeLoader
│   │   ├── radar/               # LiveRadarWorkspace, WorldRadarMap, WorldRadarMapLoader
│   │   ├── aircraft/            # IdentityCard, PhotoCard, LiveMiniMap, LiveFlightCard, fallbacks
│   │   ├── catalog/             # AircraftThumbnail, CompareWorkbench
│   │   ├── viewer3d/            # Aircraft3DCanvas, Aircraft3DLoader, ModelSelectorDropdown, liveryTexture
│   │   ├── layout/              # AppShell, TopNav, ThemeToggle, ComingSoonModal, Footer
│   │   └── ui/                  # AppLogo
│   └── lib/
│       ├── aviation/            # Lookup/live/feed/photo/catalog/livery services & upstream adapters
│       ├── db/
│       │   ├── models/          # Mongoose 9 schemas (AircraftCache, AircraftPhotoCache,
│       │   │                    #   IcaoAllocationPrefix, Airport, AirlineAsset,
│       │   │                    #   FlightHistoryCache, AircraftModel, LiveryAsset)
│       │   ├── mongoose.ts      # globalThis cached connection singleton
│       │   ├── seed-*.ts        # Idempotent MongoDB seed scripts
│       │   └── *.json           # Generated aircraft catalog & resolved Wikipedia image map
│       ├── env.ts               # Zod 4 environment validation
│       ├── rate-limit.ts        # Per-IP API rate limiting
│       └── recent-lookups.ts    # Client-side localStorage lookup history
├── next.config.ts               # standalone output, security headers, allowedDevOrigins, image hosts
├── .env.example                 # Environment variable template
└── package.json
```

*Note: Local workflow folders such as `docs/` and `scripts/` are gitignored and not committed to the public repository.*

---

## API Routes

| Method & Path | Description |
| --- | --- |
| `GET /api/v1/health` | Health check endpoint reporting app and MongoDB status |
| `GET /api/v1/aircraft/lookup?q=<reg\|hex>` | Lookup by tail registration or 6-char ICAO24 hex with cache & prefix fallback |
| `GET /api/v1/aircraft/live-feed` | Multi-hub global airborne ADS-B feed (server-cached) |
| `GET /api/v1/aircraft/photo?hex=...&reg=...&type=...` | 3-tier cached photo lookup (Planespotters hex → reg → catalog model fallback) |
| `GET /api/v1/aircraft/[hex]/live` | Live telemetry, route enrichment, airport coords, ETA & airframe details |
| `GET /api/v1/catalog/aircraft` | Search/filter/paginate the 195-model aircraft directory |
| `GET /api/v1/catalog/compare?a=<slug>&b=<slug>` | Side-by-side attributes, numeric metrics, and `%` deltas |
| `GET /api/v1/liveries` | List all 3D aircraft models and their preloaded liveries |
| `GET /api/v1/liveries/[modelSlug]` | Fetch livery options and custom asset overrides for a single 3D model |

---

## Local Setup & Seeding

### 1. Clone & Install

```bash
git clone https://github.com/siddw09/tailcheck.git
cd tailcheck
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your values (never commit `.env.local`):

```bash
cp .env.example .env.local
```

| Variable | Example / Default | Purpose |
| --- | --- | --- |
| `NODE_ENV` | `development` | Runtime mode (`development` / `production`) |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/tailcheck` | MongoDB local or Atlas connection string |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Public base URL of the app |
| `UPSTREAM_TIMEOUT_MS` | `5000` | Timeout in ms for server-side upstream aviation API requests |
| `PORT` | `3000` | HTTP server port |

### 3. Seed MongoDB

All seed scripts are idempotent (safe to re-run). When loading variables from `.env.local` via `tsx`, pass `--env-file=.env.local`:

```bash
# Using npm scripts (when MONGODB_URI is already exported in your shell)
npm run db:seed       # ICAO24 country & military hex-allocation prefixes
npm run db:seed:v2    # Airports (OurAirports) & airline assets
npm run db:seed:v3    # 195-model aircraft catalog + resolved image URLs
npm run db:seed:v4    # 5 3D aircraft models × 5 realistic liveries (25 total)

# Or directly with .env.local loaded
npx tsx --env-file=.env.local src/lib/db/seed-prefixes.ts
npx tsx --env-file=.env.local src/lib/db/seed-v2-data.ts
npx tsx --env-file=.env.local src/lib/db/seed-aircraft-catalog.ts
npx tsx --env-file=.env.local src/lib/db/seed-liveries.ts
```

### 4. Run Locally

```bash
npm run dev
```

Open `http://localhost:3000`. To test on a phone over your local Wi-Fi or hotspot:

```bash
npm run dev -- -H 0.0.0.0
```

`next.config.ts` already allows `10.187.0.28`, `10.*.*.*`, and `192.168.*.*` in `allowedDevOrigins`.

### 5. Scripts & Verification

```bash
npm run typecheck    # TypeScript check (tsc --noEmit)
npm run lint         # ESLint check (eslint .)
npm run test         # Vitest unit & integration tests
npm run test:watch   # Vitest watch mode
npm run build        # Production build (Next.js standalone)
npm run start        # Start built server
npm run test:e2e     # Playwright end-to-end tests (desktop, mobile & tablet)
```

---

## Deployment

### Vercel + MongoDB Atlas

1. Create a MongoDB Atlas cluster and copy its connection string into `MONGODB_URI`.
2. Run the four seed commands above against your Atlas `MONGODB_URI` so prefixes, airports, aircraft catalog models, and 3D liveries are populated.
3. Import the repository into [Vercel](https://vercel.com/) and configure the environment variables:
   - `MONGODB_URI`
   - `NEXT_PUBLIC_APP_URL` (your deployed Vercel URL)
   - `UPSTREAM_TIMEOUT_MS` (`5000`)
4. Deploy with the default Next.js build (`npm run build`).
5. After deploy, verify `GET /api/v1/health`, sample lookups (e.g., `G-EZBZ`, `VT-JRA`, `4010EE`, `AE01CE`), `/catalog`, `/compare`, and `/3d`.

---

## Contributing & Contact

Contributions are warmly welcomed—especially new aircraft data rows in `data/`, verified local aircraft photos (`public/images/aircraft/<slug>.jpg`), realistic 3D livery textures (`public/textures/<modelSlug>-<liveryId>.png`), or open-licensed `.glb` models (`public/models/`).

1. **Fork** the repository on GitHub.
2. Create a **feature branch**: `git checkout -b add-new-aircraft-data`
3. Make your changes and run `npm run typecheck && npm run lint && npm run test`.
4. **Open a Pull Request** describing what you added or fixed (include source attribution & license info for any images or 3D meshes).

- **Author:** Siddhesh Waghmare — [@siddw09](https://github.com/siddw09)
- **Issues & PRs:** [github.com/siddw09/tailcheck/issues](https://github.com/siddw09/tailcheck/issues)

---

## License

No `LICENSE` file is currently committed in this repository. Until a formal license file (e.g., MIT) is added, please check with the repository owner before redistributing code. Third-party 3D meshes and external aviation APIs remain under their respective licenses listed in [Data Sources & Attribution](#data-sources--attribution).

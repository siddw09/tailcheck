# Tailcheck.io — Agent Governance

## Session Start Rule (Mandatory)
Before writing any code or running commands, read `PROGRESS.md` and `docs/DECISIONS.md` to load current vertical-slice status, active ADRs, and known anti-patterns.

## Stack (Locked)
- **Framework:** Next.js `16.4.6` (App Router, React 19, Turbopack, `proxy.ts` convention — NO `middleware.ts`)
- **Language:** TypeScript `5.x` (`strict: true`, no `any`)
- **Validation:** Zod `4.6.7` (Zod v4 API — use `{ error: "..." }`, not v3 `invalid_type_error`)
- **Database:** MongoDB Atlas + Mongoose `9.12.3` (`globalThis` cached connection singleton)
- **UI:** Tailwind CSS v4 (`@theme` in CSS, no `tailwind.config.js`) + shadcn/ui (minimal white modular theme)
- **Testing:** Vitest `5.1` (Node 22.12+) + Playwright `1.65.1`
- **Deployment:** Vercel (Node.js runtime) with `output: 'standalone'` for future VPS migration

## Exact CLI Commands
```bash
npm run dev          # Start Next.js 16 dev server (Turbopack)
npm run build        # Production build + TypeScript check
npm run typecheck    # npx tsc --noEmit
npm run lint         # ESLint check
npm run test         # Vitest unit & integration tests (vitest run)
npm run test:e2e     # Playwright E2E suite (playwright test)
```

## Hard Constraints
1. **v4 Scope Active:** All 4 core features are unlocked: Feature (i) (Registration & ICAO24 Hex Lookup + airframe detail view + military/country prefix fallback), Feature (ii) (Live ADS-B Tracking, Mini-Map, Airframe Age, Airline Tail Logo, Recent Flights, and Live Flight Progress/ETA), Feature (iii) (Universal Aircraft Directory & Side-by-Side Comparison), and Feature (iv) (Interactive 3D Aircraft Livery Viewer on `/3d`, strictly lazy-loaded).
2. **No Auth:** Publicly accessible; zero login walls, session cookies, or user accounts.
3. **Server-Side Upstream Proxy:** Never call `hexdb.io`, `planespotters.net`, `adsb.lol`, or `adsbdb.com` from client components. All upstream fetches run in Next.js Route Handlers or Server Actions and cache in MongoDB.
4. **Photo Attribution:** Every Planespotters.net image MUST render `Photo © {photographer}` linking to the source photo page.
5. **No `middleware.ts`:** Next.js 16 deprecates `middleware.ts` in favor of `proxy.ts`.

## Forbidden Patterns
- Calling `mongoose.disconnect()` or `connection.close()` inside Route Handlers or Server Components.
- Testing `async` Server Components directly in Vitest (use pure `lib/` helpers for Vitest; test RSCs via Playwright).
- Using Zod v3 error options (`required_error`, `invalid_type_error`) or `tailwind.config.js`.
- Mixing `use cache` with unkeyed dynamic user/query parameters.
- Leaving `console.log` or unvalidated `req.json()` in `src/app/api/**`.

## Documentation Index
- `@PROGRESS.md` — Vertical-slice roadmap & Last Session Handoff
- `@docs/PRD.md` — v1 functional specs, `Given / When / Then` acceptance criteria, non-goals
- `@docs/ARCHITECTURE.md` — App Router boundaries, BFF cache proxy, Vercel → VPS portability
- `@docs/DESIGN.md` — Minimal white modular theme tokens, typography, component specs
- `@docs/DATABASE.md` — Mongoose 9 schemas, TTL indexes, hex-prefix seed structure
- `@docs/API_SPEC.md` — Zod 4 contracts, Route Handlers, upstream API adapters
- `@docs/TESTING.md` — Vitest 5 + Playwright 1.65 verification rules
- `@docs/SECURITY.md` — Input sanitization, rate limiting, SSRF/CORS hardening
- `@docs/DECISIONS.md` — Locked ADRs & Anti-Pattern failure log

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

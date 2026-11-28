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

### ADR-006: Phased Roadmap Isolation (Strict v1 Lock + Extension Seams)
- **Decision:** Document v2 (Live Tracking + Mini-Map), v3 (Universal Aircraft Directory + Side-by-Side Comparison), and v4 (3D Livery Viewer) as locked roadmap sections with data/route extension seams (`icaoHex`, `icaoTypeCode`, `operatorCode`, `output: 'standalone'`), while forbidding implementation of v2–v4 code during v1.
- **Rejected:** Pre-creating empty v2–v4 collections, routes, or Three.js dependencies in v1.
- **Why:** Prevents scope creep, keeps v1 bundle size and cold starts fast on Vercel, and avoids schema rot before v1 ships.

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

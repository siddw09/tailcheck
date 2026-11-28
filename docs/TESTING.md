# Testing Strategy — Tailcheck.io

## 1. Tooling (Locked)
- **Unit & Integration:** Vitest `5.1` (`happy-dom` for client components, `node` environment for `lib/` and Route Handlers). Requires Node `22.12+`.
- **End-to-End (E2E):** Playwright `1.65.1` (Chromium).
- **Important Next.js 16 Constraint:** Vitest cannot execute `async` React Server Components directly. Keep all normalization, caching, and API logic in pure TypeScript modules under `src/lib/` so Vitest tests them directly, and cover Server Component rendering via Playwright.

## 2. Test Layers & Coverage Targets
1. **Pure Logic (`src/lib/aviation/*.test.ts`):**
   - `normalize.ts`: Hex vs. registration detection (`0x40621d` → `40621D` hex; `g-stbc` → `G-STBC` reg; invalid strings rejected).
   - `hex-allocation.ts`: Country & military block matching for US, UK, India, and edge-case boundary hexes.
2. **Upstream Adapters & Zod 4 Contracts (`src/lib/aviation/adapters/*.test.ts`):**
   - Mock `fetch` responses for `hexdb.io` and `api.planespotters.net` (200 found, 404 not found, malformed JSON, timeout).
   - Verify Zod 4 schemas reject malformed upstream payloads cleanly without throwing unhandled exceptions.
3. **Route Handlers (`src/app/api/v1/aircraft/lookup/route.test.ts`):**
   - Verify `400` on invalid query, `200` on cache hit (no upstream `fetch`), `200` on cache miss (calls upstream + writes cache), and `200` `partial_hex_match` on military/unlisted hex.
4. **Playwright E2E (`e2e/lookup.spec.ts`):**
   - Home page renders search bar and sample chips.
   - Submitting a registration navigates to `/aircraft/[query]` and renders Identity + Photo Attribution (`Photo © ...`).
   - Submitting an invalid query shows inline validation error.
   - Submitting an unlisted military hex renders the Military/Unlisted fallback card.

## 3. Verification Gate (Before Any Handoff or PR)
```bash
npm run typecheck && npm run lint && npm run test && npm run build
```
E2E runs against `npm run build && npm run start` (or mocked API route intercepts in CI).

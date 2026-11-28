# Security Posture — Tailcheck.io

## 1. Public Access & Threat Model
Tailcheck.io has **no user accounts, passwords, or PII** in v1. Primary risks are upstream API quota exhaustion, SSRF via crafted query strings, XSS from unescaped third-party strings, and MongoDB connection exhaustion.

## 2. Mandatory Controls
1. **Strict Input Allowlisting (SSRF Prevention):**
   - `q` parameter MUST pass `/^[A-Z0-9-]{2,12}$/` after normalization before interpolating into any upstream URL (`hexdb.io` or `planespotters.net`).
   - Always encode with `encodeURIComponent()` and set `AbortSignal.timeout(5000)` on every upstream `fetch`.
2. **IP Rate Limiting:**
   - Protect `GET /api/v1/aircraft/lookup` at `30 requests / minute / IP` (sliding window or token bucket) to prevent bots from exhausting free community APIs.
3. **XSS & Image Domain Allowlisting:**
   - Render all upstream strings (`RegisteredOwners`, `photographer`, `Type`) via React JSX text nodes only (never `dangerouslySetInnerHTML`).
   - Restrict `next/image` `remotePatterns` strictly to `t.planespotters.net` and `cdn.planespotters.net`.
   - Validate all external photo links start with `https://`.
4. **Security Headers (`next.config.ts` / `src/proxy.ts`):**
   - Set `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`.
5. **Secrets & Env Hygiene:**
   - `MONGODB_URI` is server-only (never `NEXT_PUBLIC_*`).
   - Validate all env vars at startup via `src/lib/env.ts` (Zod 4).

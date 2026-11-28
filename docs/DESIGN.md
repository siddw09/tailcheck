# Design Specification — Tailcheck.io (`Aero Precision Telemetry`)

Synced from Google Stitch project **Tailcheck Aviation Hub** (`projects/681400839314680233`, Design System: `Aero Precision Telemetry`).

## 1. Visual Philosophy & Local References
An ultra-precise, mission-critical aviation instrumentation UI inspired by Swiss editorial grids and Dieter Rams' functionalism:
- **Architectural Substrates:** Laboratory-grade alabaster canvas (`#FAF8FF` light / `#0B1120` dark) layered with pure white (`#FFFFFF`) or deep slate (`#0F172A`) containers and crisp `1px` structural hairlines (`#DAE2FD` / `#1E293B`).
- **Dual-Role Typography:** `Inter` for structural hierarchy; `JetBrains Mono` with `tabular-nums` for all ICAO24 hex codes, tail registrations, type codes, and telemetry readouts.
- **Zero-Scroll Desktop Hero:** Fixed `56px` (`h-14`) top navbar + fixed `240px` (`w-60`) left vertical feature sidebar, framing a zero-scroll 12-column split hero on `/`.
- **Light & Dark Mode:** Class-based `dark` mode (`html.dark`) controlled via the navbar theme toggle button (`light_mode` / `dark_mode`).

### Local Stitch Assets & References
- **Primary Hero Render:** `public/images/hero-a350-air-india.png` (`1200×896` PNG — Air India Airbus A350-900 isometric studio render)
- **Secondary Hero Render:** `public/images/hero-jet-hybrid.png` (`1200×896` PNG — Modern commercial/military hybrid jet render)
- **HTML Reference:** `.stitch/design-screen.html` (and `.stitch/prototype-screen.html`)

---

## 2. Color Tokens (Tailwind CSS v4 `@theme` + `.dark`)
Place directly in `src/app/globals.css` (do NOT create `tailwind.config.js`):

### Light Mode Tokens (Default)
```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  /* Surfaces & Canvas */
  --color-background: #FAF8FF;
  --color-surface: #FAF8FF;
  --color-surface-container-lowest: #FFFFFF;
  --color-surface-container-low: #F2F3FF;
  --color-surface-container: #EAEDFF;
  --color-surface-container-high: #E2E7FF;
  --color-surface-container-highest: #DAE2FD;
  --color-surface-variant: #DAE2FD;
  --color-surface-dim: #D2D9F4;
  --color-surface-tint: #4059AA;

  /* Ink & Borders */
  --color-on-background: #131B2E;
  --color-on-surface: #131B2E;
  --color-on-surface-variant: #444651;
  --color-outline: #757682;
  --color-outline-variant: #C5C5D3;

  /* Brand & Telemetry Accents */
  --color-primary: #00236F;
  --color-on-primary: #FFFFFF;
  --color-primary-container: #1E3A8A;
  --color-on-primary-container: #90A8FF;
  --color-secondary: #006591;
  --color-on-secondary: #FFFFFF;
  --color-secondary-container: #39B8FD;
  --color-on-secondary-container: #004666;

  /* Live / Status Beacons (Emerald) */
  --color-tertiary: #00311F;
  --color-tertiary-container: #004A31;
  --color-on-tertiary-container: #27C38A;
  --color-tertiary-fixed-dim: #4EDEA3;

  /* Semantic: Military & Error */
  --color-mil-bg: #FEF3C7;
  --color-mil-ink: #92400E;
  --color-mil-border: #FDE68A;
  --color-error: #BA1A1A;
  --color-error-container: #FFDAD6;
  --color-on-error-container: #93000A;

  /* Typography */
  --font-sans: var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
```

### Dark Mode Overrides (`html.dark`)
```css
.dark {
  --color-background: #0B1120;
  --color-surface: #0B1120;
  --color-surface-container-lowest: #0F172A;
  --color-surface-container-low: #162036;
  --color-surface-container: #1E293B;
  --color-surface-container-high: #283548;
  --color-surface-container-highest: #334155;
  --color-surface-variant: #1E293B;

  --color-on-background: #F1F5F9;
  --color-on-surface: #F1F5F9;
  --color-on-surface-variant: #94A3B8;
  --color-outline: #64748B;
  --color-outline-variant: #475569;

  --color-primary: #60A5FA;
  --color-on-primary: #0B1120;
  --color-primary-container: #2563EB;
  --color-on-primary-container: #DBEAFE;
  --color-secondary: #38BDF8;
  --color-secondary-container: #0284C7;

  --color-tertiary-container: #34D399;
  --color-on-tertiary-container: #10B981;
  --color-tertiary-fixed-dim: #34D399;

  --color-mil-bg: #451A03;
  --color-mil-ink: #FDE68A;
  --color-mil-border: #78350F;
  --color-error: #F87171;
  --color-error-container: #450A0A;
  --color-on-error-container: #FECACA;
}
```

---

## 3. Typography Scale (`Inter` + `JetBrains Mono`)
Loaded via `next/font/google` in `src/app/layout.tsx`:

| Token | Font | Size / Line-Height | Weight | Letter Spacing | Usage |
|---|---|---|---|---|---|
| `headline-xl` | Inter | `36px / 44px` | `600` | `-0.03em` | Desktop Hero H1 (`28px/36px` mobile) |
| `headline-lg` | Inter | `24px / 32px` | `600` | `-0.02em` | Detail Page Hero / Section Headings |
| `headline-md` | Inter | `18px / 24px` | `600` | `-0.015em` | Card Titles |
| `headline-sm` | Inter | `15px / 20px` | `600` | `-0.01em` | Wordmark (`Tailcheck.io`), CTA text |
| `body-lg` | Inter | `15px / 22px` | `400` | `-0.005em` | Hero subtitle |
| `body-md` | Inter | `13px / 18px` | `400` | `0em` | Sidebar nav items, standard body |
| `body-sm` | Inter | `12px / 16px` | `400` | `0em` | Chip sublabels, photo attribution |
| `label-code-lg` | JetBrains Mono | `13px / 18px` | `500` | `-0.01em` | Search bar input |
| `label-code-md` | JetBrains Mono | `11px / 16px` | `500` | `0.02em` | Chip codes, telemetry values, navbar status |
| `label-code-sm` | JetBrains Mono | `10px / 14px` | `500` | `0.05em` | Micro-labels, `BETA`, `v2`/`v3`/`v4` pills |
| `label-meta` | Inter | `11px / 14px` | `500` | `0.04em` | Uppercase card section headers |

---

## 4. App Shell & v1 Page Layouts

### Global App Shell (`AppShell`)
1. **Top Navbar (`fixed top-0 left-0 w-full z-50 h-14 bg-surface-container-lowest border-b border-surface-variant`):**
   - **Left:** `32×32` `rounded-lg bg-primary-container` flight icon + `Tailcheck.io` wordmark + `BETA` mono badge (`bg-surface-container`).
   - **Right:**
     - Status pill (`FEED ACTIVE · ADS-B / OPEN ACCESS` with pulsing `bg-tertiary-fixed-dim` dot).
     - Light/Dark mode toggle button (`w-8 h-8 rounded-lg border border-surface-variant`, toggles `dark` class on `<html>` + persists in `localStorage`).
     - Open-access avatar badge (`w-8 h-8 rounded-full bg-primary`).
2. **Left Vertical Feature Sidebar (`fixed left-0 top-14 h-[calc(100vh-3.5rem)] w-60 bg-surface-container-lowest border-r border-surface-variant z-40 hidden md:flex flex-col justify-between p-2`):**
   - **Nav Links** (Active style: `bg-surface-container text-primary font-semibold border-l-[3px] border-primary` with `aria-current="page"`):
     - `Tail & Hex Lookup` (`/`, active on `/` and `/aircraft/*`)
     - `Live Radar Tracker` (`/live`, **unlocked in v2** with emerald live dot `bg-tertiary-fixed-dim`)
     - `Search & Compare` (`/catalog` and `/compare`, **unlocked in v3**)
     - `3D Livery Viewer` (`/3d`, **unlocked in v4**)
   - **Bottom Status Box (`bg-surface-container-low border border-surface-variant rounded-lg p-2.5`):**
     - `OPEN ACCESS · NO LOGIN`
     - `ADS-B LINK: CONNECTED`

### A. Zero-Scroll Hero Home Page (`/`)
Desktop container: `md:pl-60 pt-14 min-h-screen lg:h-screen lg:overflow-hidden bg-background flex items-center`:
- **12-Column Split Grid (`max-w-7xl mx-auto px-6 py-4 grid grid-cols-12 gap-8 items-center`):**
  1. **Left Column (`col-span-12 lg:col-span-6`) — Airframe Viewport Blueprint Card:**
     - Header strip (`bg-surface-container-low`): `AIRFRAME VIEWPORT · ORTHO_PROJ v4.1` | `FOV: 38.5° / GRID: ACTIVE 0.25M`.
     - `aspect-[4/3]` showcase with dot-matrix grid overlay, crosshair hairlines, `LAT 51.4700°N` reticle, local render `/images/hero-a350-air-india.png`, and floating telemetry pills (`REF: #A350-900 · VT-JRA`, `ICAO: 4010EE · LON: 0.4543°W`, `CRUISE · FL360 / 482 KTS`).
     - 3-column footer strip (`WINGSPAN 35.80 M` | `MTOW 97,000 KG` | `SQUAWK 7700 (NONE)`).
  2. **Right Column (`col-span-12 lg:col-span-6`) — Search & Decoder:**
     - Eyebrow pill: `GLOBAL AIRFRAME REGISTRY · COMMERCIAL · MILITARY · CARGO`.
     - H1: `Search, decode, and compare every aircraft.`
     - Subtitle: `An open-access workspace for avgeeks and spotters to inspect any airframe by registration or ICAO24 hex code, cross-compare specs across body types, and explore 3D liveries.`
     - Search Bar (`h-14 bg-surface-container-lowest rounded-xl shadow-md p-1.5 flex items-center`): reticle icon, `JetBrains Mono` input (`Enter tail number (G-EZBZ) or ICAO hex (4010EE)`), clear button, `Lookup →` CTA (`bg-primary hover:bg-primary-container text-on-primary`). Inline error line below input on invalid format.
     - Hint line: `SYNTAX: [A-Z0-9-]{2,12} · HEX BASE-16 DETECT ENABLED`.
     - **Popular Live Lookups (4-card grid):**
       - `G-EZBZ` (`Commercial · A320`)
       - `40621D` (`Wide-body · B77W`)
       - `AE01CE` (`USAF · KC-135R`)
       - `8004A1` (`Air India · A350`)
     - **Recent Lookups Row:** Shown when `localStorage['tailcheck_recent']` is non-empty (max 6 chips + `Clear` button).
     - **Telemetry Ticker Bar:** `58,420 ACTIVE TAILS` | `194 ICAO NATIONS` | `LIVE 1090MHZ FEED`.

### B. Aircraft Detail Page (`/aircraft/[query]`)
Inside the same `AppShell` (`md:pl-60 pt-14 min-h-screen bg-background`):
- **Sticky Sub-Header (`border-b border-surface-variant bg-surface-container-lowest/95 backdrop-blur px-6 py-3`):** Compact inline `SearchBar` (`h-10`) + back link (`/`).
- **Modular Bento Grid (`max-w-6xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-4`):**
  1. **Identity & Operator Card (`lg:col-span-7`):** `bg-surface-container-lowest border border-surface-variant rounded-xl` displaying hero monospace Registration (or Hex if unlisted), secondary Hex/Reg badge, Civil/Military pill (`bg-mil-bg text-mil-ink border-mil-border`), Airline/Air Force, Country, Manufacturer & Model.
  2. **Photo Card (`lg:col-span-5`):** `aspect-[16/10]` frame with `next/image` (`object-cover`) + footer `Photo © {photographer}` link (`target="_blank" rel="noopener noreferrer"`); clean vector silhouette placeholder if no photo exists.
  3. **Technical & Registry Metadata Strip (`lg:col-span-12`):** 4-column segmented grid (`ICAO Type Code`, `Mode-S Hex`, `Operator Code`, `Registry Source`).
  4. **Military / Unlisted Fallback Card (`status === 'partial_hex_match'`):** Clean banner card showing resolved Country, Allocation Block (`startHex–endHex`), and Military/State badge.
  5. **Not Found State (`status === 'not_found'`):** Centered modular card showing searched query in monospace, format tips, and clickable sample chips.

---

## 5. v2 Live Tracking & Expanded Airframe Dossier UI (Synced with Stitch `Tailcheck.io — Live Radar Tracker`)

### A. Identity Card Upgrade (`IdentityCard`)
- Supports both the full `/aircraft/[query]` Bento view (`lg:col-span-7`) and the compact stacked `/live` right-panel card.
- Adds **Airframe Age** badge (`Built {year} · {age} yrs`) when `yearBuilt` is available, plus a 4-cell specs breakdown inset (`bg-surface-container-low p-2.5 rounded-lg`) on `/live`.
- Adds **Airline Tail Logo** (`32×32` rounded container in `bg-surface-container-low border border-surface-variant`, or operator monogram fallback) next to operator name.
- Adds **Live / Grounded Status Pill** (`Live ADS-B` with pulsing `bg-tertiary-fixed-dim` emerald dot when `isLive === true`, or `On Ground` in `bg-surface-container-low text-on-surface-variant`).

### B. Live Mini-Map Card (`LiveMiniMap`)
- Loaded strictly via `next/dynamic(..., { ssr: false })` inside a `bg-surface-container-lowest border border-surface-variant rounded-xl overflow-hidden` card.
- **Micro-Header (`bg-surface-container-low border-b border-surface-variant`):** Left vertical primary accent pill (`w-1.5 h-3 bg-primary rounded-full`) + `TACTICAL RADAR · EN-ROUTE FLIGHT PATH`; right `PROJ: MERCATOR GEO-LAT/LON` (or live coordinates).
- **Map Style:** Adapts to `html.dark` — OpenFreeMap `positron` basemap in Light mode, OpenFreeMap `dark` basemap in Dark mode.
- **Top-Left Floating Telemetry HUD Glass Pills (`bg-surface-container-lowest/95 backdrop-blur-md shadow-sm`):** `ALT` (with `bg-secondary-container` dot), `GS`, `HDG`, and `SQK` (with `bg-tertiary-fixed-dim` dot) in `JetBrains Mono` `tabular-nums`.
- **Bottom-Left Beacon Coordinates Pill:** `BEACON LAT: ... · LON: ...` with pulsing emerald sensor icon.
- **Bottom-Right Utility Dock:** Zoom in (`+`), Zoom out (`-`), Center flight button, and `ADS-B` layer pill.
- **Overlays:** Rotated aircraft heading marker (`trackDeg`), origin-to-destination dashed great-circle arc (`#1D4ED8` light / `#60A5FA` dark).
- **Grounded State:** Clean radar standby card when `isLive === false` showing `Aircraft On Ground or Out of Coverage`.

### C. Live Flight Progress Card (`LiveFlightCard`)
- Displays **Callsign**, **Current Time (UTC)**, **Departure (`ORIGIN_IATA` / `ORIGIN_ICAO`) ───✈─── Arrival (`DEST_IATA` / `DEST_ICAO`)** progress bar (`progressPct%`, elapsed/remaining time, great-circle distance), local departure time, and **ETA**.
- Monospace telemetry 3-cell / 2×2 inset grid (`bg-surface-container-low`, `JetBrains Mono` `tabular-nums`): Altitude (`ft`), Ground Speed (`kts`), Heading / V/S (`°` / `fpm`), and Squawk.
- Automatically polls `/api/v1/aircraft/[hex]/live` every `15s` while `document.visibilityState === 'visible'`.

### D. Recent Flights Card (`RecentFlightsCard`)
- Compact modular list/table (`bg-surface-container-lowest border border-surface-variant rounded-xl`) showing up to 5 recent flight legs (`Callsign`, `DEP → ARR`, `Date (UTC)`, `Duration`, and `EN ROUTE` / `LANDED` status) plus a `MLAT / DUAL 1090MHZ NETWORK` footer.
- Clean empty state (`No recent flight legs cached yet for this airframe.`) when `recentFlights` is empty.

### E. Dedicated Live Radar Tracker Page (`/live`)
- Accessible from the unlocked `Live Radar Tracker` sidebar item (`bg-surface-container text-primary font-semibold border-l-[3px] border-primary`).
- **Top Telemetry Strip & Search Control (`bg-surface-container-low border border-surface-variant rounded-xl`):**
  - Left: ICAO24 hex search input with `Track Hex` CTA, `HEX {activeHex}` badge, quick-try hex chips, and `Full Dossier ({activeHex})` link.
  - Right: `LIVE · 15S REFRESH` pulsing pill, `1090 MHz ADS-B ACTIVE` pill, and live UTC clock pill (`bg-primary text-on-primary`).
- **60% / 40% Split-View Workspace (`lg:flex-row` on desktop, stacked on mobile):**
  - **Left Panel (`lg:w-[60%]`):** Full-height `LiveMiniMap` tactical radar canvas.
  - **Right Panel (`lg:w-[40%]`):** Vertically stacked `IdentityCard` (compact mode with tail logo + airframe age), `LiveFlightCard` (route progress + ETA + telemetry grid), and `RecentFlightsCard`.

---

## 6. v3 Universal Aircraft Directory & Side-by-Side Comparison UI (Synced with Stitch `Tailcheck.io — Search & Compare Aircraft`)

### A. Directory Page (`/catalog`)
- **Top Filter & Search Bar (`bg-surface-container-low border-b border-surface-variant`):**
  - Name search input (`Search aircraft by name, manufacturer, or ICAO type...`)
  - **Category Filter Pills:** `All`, `Commercial`, `Fighter Jets`, `Military`, `Helicopters` (active pill: `bg-primary-container text-on-primary shadow-sm`; inactive: `bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container`).
  - **Operator Dropdowns:** `Airline: All Carriers` and `Air Force: Global` selects (`h-9 rounded-lg bg-surface-container-lowest border border-surface-variant`).
  - **Quick Preset Strip:** `A321neo vs A350-900 (Cross-Body)`, `Rafale vs F-35A (Fighters)`, `Apache vs Chinook (Helicopters)` linking directly to `/compare?a=...&b=...`.
- **Modular Aircraft Grid (`grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4`):**
  - Each card (`bg-surface-container-lowest border border-surface-variant rounded-xl p-4`) shows category & body-type badges, ICAO type code (`JetBrains Mono`), manufacturer + model name, key spec summary (`Range`, `Cruise/Max Speed`, `Capacity`), operator tags, and a `+ Compare` / `Selected` toggle button.
- **Floating Compare Bar (Sticky bottom when 1–2 aircraft are selected):**
  - Shows selected A vs B chips and `Compare Now →` CTA navigating to `/compare?a={slugA}&b={slugB}`.

### B. Side-by-Side Comparison Page (`/compare?a={slugA}&b={slugB}`)
- **Top Filter & Quick Preset Bar:** Same Stitch `Presets` strip + category filter context.
- **Dual Side-by-Side Comparison Header (`grid-cols-1 lg:grid-cols-2 gap-4`):**
  - **Left Card (Cobalt Indicator):** Top `h-1.5 bg-primary-container` accent bar, searchable aircraft picker (`Select primary aircraft`), category/body-type pill, manufacturer, ICAO type code, and first-flight year.
  - **Right Card (Slate Indicator):** Top `h-1.5 bg-inverse-surface` accent bar, searchable aircraft picker (`Select secondary aircraft`), category/body-type pill, manufacturer, ICAO type code, and cross-body indicator badge when body types differ.
- **12-Column Comparison Matrix (`bg-surface-container-lowest border border-surface-variant rounded-xl p-5 space-y-4`):**
  - Each metric row (`Range (NM)`, `Cruise Speed (KTS)`, `Max Speed (KTS)`, `MTOW (KG)`, `Wingspan / Rotor (M)`, `Length (M)`, `Service Ceiling (FT)`, `Capacity / Crew`):
    - `md:col-span-3`: Metric label (`font-medium text-on-surface`)
    - `md:col-span-7`: Dual horizontal bars (`h-2.5 rounded-full bg-surface-container-low`) — top bar in Cobalt (`bg-primary-container`), bottom bar in Slate (`bg-inverse-surface`), each paired with right-aligned `JetBrains Mono` `tabular-nums` value.
    - `md:col-span-2`: Percentage delta badge (`bg-tertiary-fixed text-on-tertiary-fixed` or `bg-surface-container text-on-surface-variant`, e.g. `+118.9% RANGE`).

---

## 7. v4 Interactive 3D Aircraft Livery Viewer (Synced with Stitch `Tailcheck.io — 3D Livery Viewer`)

### A. Studio Viewport (`/3d`)
- **Canvas & Backdrop:** Full-height studio viewport (`h-[calc(100vh-3.5rem)]`) with subtle CAD coordinate grid + radial vignette adapting cleanly to Light (`#FAF8FF` / `#FFFFFF`) and Dark (`#0B1120` / `#0F172A`) themes.
- **Floating Top-Left Bar:** Aircraft model selector pill (`Airbus A350-900`, `WIDE-BODY · ICAO A359`) + quick telemetry readout.
- **Floating Top-Right Bar:** Camera Angle Presets segmented tray (`3/4 Hero`, `Side Profile`, `Top Ortho`, `Nose`) where active preset uses `bg-primary-container text-on-primary`.
- **Lazy-Loaded 3D Viewport (`Aircraft3DCanvas.tsx`):** Strictly loaded via `next/dynamic(..., { ssr: false })` using `three`, `@react-three/fiber`, and `@react-three/drei`. Renders studio-lit 3D aircraft geometry with live PBR livery material switching and OrbitControls.
- **Floating Bottom Airline Livery Dock:** `LIVERY REPERTORY` pill bar with horizontal scrollable airline livery chips (`Air India`, `Emirates`, `Lufthansa`, `Singapore Airlines`, `British Airways`, `IndiGo`, etc.) showing livery color swatches.

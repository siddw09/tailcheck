# API Specification — Tailcheck.io

All endpoints are public (no authentication required) and validate inputs/outputs with **Zod 4.6.7**.

## 1. v1 Endpoints (Active)

### `GET /api/v1/health`
Verifies application liveness and MongoDB Atlas connectivity.
- **200 OK:** `{ "ok": true, "db": "connected", "timestamp": "2026-11-24T00:00:00.000Z" }`
- **503 Service Unavailable:** `{ "ok": false, "db": "disconnected" }`

### `GET /api/v1/aircraft/lookup?q={query}`
Resolves an ICAO24 hex code (6 hex chars) or tail registration number to normalized aircraft metadata + attributed photo.

#### Query Validation (Zod 4)
- `q`: string, trimmed, uppercased, optional `0x` prefix stripped, length `2..12`, matches `/^[A-Z0-9-]+$/`.
- **Classification:**
  - `hex`: exactly 6 characters matching `/^[0-9A-F]{6}$/`.
  - `registration`: all other valid queries matching `/^[A-Z0-9-]{2,12}$/`.

#### Response Contracts
- **200 OK (`found`):**
```json
{
  "status": "found",
  "queryType": "hex",
  "source": "cache",
  "aircraft": {
    "icaoHex": "4010EE",
    "registration": "G-EZBZ",
    "operator": "easyJet Airline",
    "operatorCode": "EZY",
    "country": "United Kingdom",
    "countryCode": "GB",
    "isMilitary": false,
    "manufacturer": "Airbus",
    "model": "A319 111",
    "icaoTypeCode": "A319",
    "photo": {
      "thumbnailUrl": "https://t.planespotters.net/...",
      "largeUrl": "https://t.planespotters.net/...",
      "link": "https://www.planespotters.net/photo/...",
      "photographer": "John Doe"
    }
  }
}
```
- **200 OK (`partial_hex_match` — Military / Unlisted Airframe):**
```json
{
  "status": "partial_hex_match",
  "queryType": "hex",
  "source": "icao_prefix_fallback",
  "aircraft": {
    "icaoHex": "AE01CE",
    "registration": null,
    "operator": "USAF / US Military",
    "operatorCode": null,
    "country": "United States",
    "countryCode": "US",
    "isMilitary": true,
    "manufacturer": null,
    "model": null,
    "icaoTypeCode": null,
    "photo": null
  }
}
```
- **404 Not Found (`not_found`):** `{ "status": "not_found", "error": "No aircraft or allocation block matched." }`
- **400 Bad Request:** `{ "status": "invalid_input", "error": "Enter a valid 6-character ICAO hex or tail registration." }`
- **429 Too Many Requests:** `{ "status": "rate_limited", "error": "Rate limit exceeded. Retry shortly." }`

## 2. v1 Upstream Adapters (Server-Only, 5s Timeout)
1. **hexdb.io:**
   - Hex → Aircraft: `GET https://hexdb.io/api/v1/aircraft/{hex}`
   - Reg → Hex: `GET https://hexdb.io/reg-hex?reg={reg}` (returns plain text hex or `404`/`n/a`)
2. **Planespotters.net:**
   - Primary: `GET https://api.planespotters.net/pub/photos/hex/{hex}`
   - Fallback: `GET https://api.planespotters.net/pub/photos/reg/{reg}`
   - Parse `photos[0]` (`thumbnail_large.src`, `thumbnail.src`, `link`, `photographer`).

---

## 3. v2 Endpoints & Upstream Adapters (Active)

### `GET /api/v1/aircraft/[hex]/live`
Returns real-time ADS-B telemetry, origin/destination route details, elapsed/ETA calculation, airline tail logo, airframe age, and recent flights for a valid 6-character ICAO24 hex code.
- **Rate Limit:** 60 req/min/IP sliding window (`HTTP 429` `{ "status": "rate_limited", "error": "..." }`).
- **Path Validation (Zod 4):** `hex` trimmed, uppercased, optional `0x` stripped, must match `/^[0-9A-F]{6}$/` (`HTTP 400` on invalid hex).
- **200 OK (Airborne):**
```json
{
  "status": "ok",
  "icaoHex": "4010EE",
  "isLive": true,
  "checkedAt": "2026-11-28T15:00:00.000Z",
  "airframe": {
    "yearBuilt": 2018,
    "airframeAgeYears": 8,
    "operatorCode": "EZY",
    "operatorName": "easyJet Airline",
    "tailLogoUrl": "https://..."
  },
  "position": {
    "lat": 51.47,
    "lon": -0.4543,
    "altFt": 36000,
    "groundSpeedKts": 452,
    "trackDeg": 248,
    "verticalRateFpm": 0,
    "squawk": "4211"
  },
  "flight": {
    "callsign": "EZY123",
    "origin": { "icao": "EGLL", "iata": "LHR", "name": "London Heathrow", "city": "London", "lat": 51.4775, "lon": -0.4614, "timezone": "Europe/London" },
    "destination": { "icao": "KJFK", "iata": "JFK", "name": "John F. Kennedy Intl", "city": "New York", "lat": 40.6398, "lon": -73.7789, "timezone": "America/New_York" },
    "departureUtc": "2026-11-28T12:00:00.000Z",
    "etaUtc": "2026-11-28T19:15:00.000Z",
    "progressPct": 42
  },
  "recentFlights": [
    {
      "callsign": "EZY122",
      "originIcao": "LEPA",
      "originIata": "PMI",
      "destinationIcao": "EGLL",
      "destinationIata": "LHR",
      "departureUtc": "2026-11-28T07:30:00.000Z",
      "arrivalUtc": "2026-11-28T09:50:00.000Z",
      "durationMinutes": 140
    }
  ]
}
```
- **200 OK (Grounded / Not Transmitting):** `isLive: false`, `position: null`, `flight: null`, with `airframe` and `recentFlights` still populated when available.

### v2 Upstream Adapters (Server-Only, 5s Timeout, `User-Agent: Tailcheck.io/1.0`)
1. **adsb.lol:** `GET https://api.adsb.lol/v2/hex/{hex}` — Live ADS-B state vector (`ac[0]`: `lat`, `lon`, `alt_baro`, `gs`, `track`, `baro_rate`, `squawk`, `flight`, `year`).
2. **adsbdb.com:** `GET https://api.adsbdb.com/v0/callsign/{callsign}` — Callsign → `origin` & `destination` ICAO/IATA airport metadata.

---

## 4. v3 Endpoints (Active)

### `GET /api/v1/catalog/aircraft`
Searches and filters the `aircraft_models` encyclopedia across commercial airliners, fighter jets, military aircraft, and helicopters.
- **Query Validation (Zod 4):**
  - `q`: optional search string (matches `name`, `manufacturer`, `icaoTypeCode`)
  - `category`: optional `'commercial' | 'fighter' | 'military_support' | 'helicopter'`
  - `bodyType`: optional `'narrow_body' | 'wide_body' | 'regional' | 'supersonic_fighter' | 'transport' | 'rotorcraft'`
  - `airline`: optional airline name filter
  - `airForce`: optional air force filter
  - `page`: optional integer `>= 1` (default `1`, limit `24` per page)
- **200 OK:**
  ```json
  {
    "status": "ok",
    "total": 20,
    "page": 1,
    "items": [ { "slug": "airbus-a350-900", "name": "A350-900", "manufacturer": "Airbus", "icaoTypeCode": "A359", "category": "commercial", "bodyType": "wide_body", "airlines": ["Air India", "Lufthansa"], "airForces": [], "specs": { "...": "..." } } ],
    "facets": { "airlines": ["..."], "airForces": ["..."] }
  }
  ```

### `GET /api/v1/catalog/compare?a={slugA}&b={slugB}`
Returns both aircraft models and normalized side-by-side spec comparisons with percentage deltas (supports both same-body-type and cross-body-type pairs).
- **Query Validation (Zod 4):** `a` and `b` are lowercase slugs matching `/^[a-z0-9-]+$/`.
- **200 OK:** `{ "status": "ok", "aircraftA": {...}, "aircraftB": {...}, "isCrossBodyType": true, "metrics": [ { "key": "rangeNm", "label": "Range (NM)", "unit": "NM", "valueA": 3700, "valueB": 8100, "pctA": 45.7, "pctB": 100, "deltaPct": 118.9 } ] }`
- **400 Bad Request:** `{ "status": "invalid_input", "error": "..." }`
- **404 Not Found:** `{ "status": "not_found", "error": "One or both aircraft models were not found." }`

---

## 5. v4 Endpoints (Active)

### `GET /api/v1/liveries`
Lists all 3D-enabled aircraft models and their available airline/air-force liveries.
- **200 OK:** `{ "status": "ok", "items": [ { "modelSlug": "airbus-a350-900", "modelName": "Airbus A350-900", "icaoTypeCode": "A359", "airframeShape": "wide_body", "defaultLiveryId": "air-india-vista", "liveries": [...] } ] }`

### `GET /api/v1/liveries/[modelSlug]`
Returns the 3D mesh manifest and livery palette/texture list for a specific `modelSlug`.
- **Path Validation (Zod 4):** `modelSlug` matches `/^[a-z0-9-]+$/` (`HTTP 400` on invalid slug).
- **200 OK:** `{ "status": "ok", "asset": { ... } }`
- **404 Not Found:** `{ "status": "not_found", "error": "3D livery asset not found for this aircraft model." }`

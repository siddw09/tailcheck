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

## 3. Reserved Future Endpoints (v2–v4 — Do Not Implement in v1)
- **v2:** `GET /api/v1/aircraft/[hex]/live` — Live ADS-B coordinates, altitude, speed, heading, current route (departure → destination, elapsed time, ETA), and recent flight legs.
- **v3:** `GET /api/v1/catalog/aircraft?q=&category=&airline=&airForce=` — Search & filter commercial, fighter, military, and helicopter catalog.
- **v3:** `GET /api/v1/catalog/compare?a={slugA}&b={slugB}` — Normalized side-by-side spec delta payload (same or cross body type).
- **v4:** `GET /api/v1/liveries/[icaoTypeCode]` — Base 3D `.glb` mesh manifest + list of available airline livery textures.

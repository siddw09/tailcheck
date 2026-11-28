# Database Specification — Tailcheck.io (MongoDB Atlas + Mongoose 9.12.3)

## 1. Serverless Connection Singleton (`src/lib/db/mongoose.ts`)
Vercel serverless functions spin up concurrent Node.js instances. Opening a fresh connection per request—or calling `mongoose.disconnect()`—will exhaust MongoDB Atlas free/shared tier limits.

**Mandatory Pattern:**
- Store `{ conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null }` on `globalThis.__mongooseCache`.
- Connect with `{ maxPoolSize: 10, serverSelectionTimeoutMS: 5000, bufferCommands: false }`.
- Export `connectToDatabase()` and reuse it across all Route Handlers and Server Components. Never close the connection per request.

## 2. Collection 1 (v1): `aircraft_caches` (`AircraftCache`)
Acts as a read-through cache for `hexdb.io` + `Planespotters.net` responses with automatic MongoDB TTL expiration.

| Field | Mongoose Type | Required | Constraints / Notes |
|---|---|---|---|
| `lookupKey` | `String` | Yes | Unique normalized key (`hex:4010EE` or `reg:G-EZBZ`) |
| `icaoHex` | `String` | No | Uppercase 6-char hex (`^[0-9A-F]{6}$`) — **join seam for v2 live tracking** |
| `registration` | `String` | No | Uppercase tail registration (`G-EZBZ`, `VT-ANI`) |
| `status` | `String` | Yes | Enum: `'found' \| 'partial_hex_match' \| 'not_found'` |
| `operator` | `String` | No | Airline or Air Force name |
| `operatorCode` | `String` | No | ICAO 3-letter operator code (e.g., `EZY`, `AIC`) — **join seam for v2 tail logos** |
| `country` | `String` | No | Country of registry |
| `countryCode` | `String` | No | ISO 3166-1 alpha-2 (`GB`, `IN`, `US`) |
| `isMilitary` | `Boolean` | Yes | Default `false` |
| `manufacturer` | `String` | No | e.g., `Airbus`, `Boeing`, `Lockheed Martin` |
| `model` | `String` | No | e.g., `A319 111`, `777-36N(ER)` |
| `icaoTypeCode` | `String` | No | e.g., `A319`, `B77W`, `F16` — **join seam for v3 catalog & v4 3D models** |
| `photo` | Subdocument | No | `{ thumbnailUrl, largeUrl, link, photographer }` |
| `source` | `String` | Yes | `'hexdb+planespotters' \| 'icao_prefix_fallback' \| 'none'` |
| `expiresAt` | `Date` | Yes | `+7 days` (`found`), `+24 hours` (`partial_hex_match`), `+6 hours` (`not_found`) |
| `createdAt` / `updatedAt` | `Date` | Auto | `timestamps: true` |

**Indexes:**
- `{ lookupKey: 1 }` (`unique: true`)
- `{ icaoHex: 1 }` (`sparse: true`)
- `{ registration: 1 }` (`sparse: true`)
- `{ expiresAt: 1 }` with `{ expireAfterSeconds: 0 }` (TTL index)

## 3. Collection 2 (v1): `icao_allocation_prefixes` (`IcaoAllocationPrefix`)
Seeded offline reference table mapping 24-bit ICAO Mode-S address blocks to countries and military allocations so fighter jets, military transports, and unlisted helicopters still return meaningful country/air-force metadata.

| Field | Mongoose Type | Required | Notes |
|---|---|---|---|
| `startInt` | `Number` | Yes | `parseInt(startHex, 16)` |
| `endInt` | `Number` | Yes | `parseInt(endHex, 16)` |
| `startHex` | `String` | Yes | 6-char uppercase hex |
| `endHex` | `String` | Yes | 6-char uppercase hex |
| `country` | `String` | Yes | e.g., `United States`, `India`, `United Kingdom` |
| `countryCode` | `String` | Yes | ISO alpha-2 (`US`, `IN`, `GB`) |
| `isMilitary` | `Boolean` | Yes | `true` for known military blocks |
| `notes` | `String` | No | e.g., `USAF / US Military`, `RAF / UK Military`, `Indian Air Force / India` |

**Index:** `{ startInt: 1, endInt: 1 }`

### Seed Script (`src/lib/db/seed-prefixes.ts`)
Must be **idempotent** (`bulkWrite` with `updateOne` + `upsert: true` keyed on `{ startInt, endInt }`) and include military-specific blocks (US Mil `ADF7C8–AFFFFF`, UK Mil `43C000–43CFFF`, German Mil `3E8000–3EBFFF`, Australian Mil `7CF800–7CFFFF`) plus major civil country blocks (US, UK, India, Germany, France, Canada, Japan, Australia, UAE, Singapore).

---

## 4. v2 Collections (Active)

### Collection 3 (v2): `airports` (`Airport`)
Seeded reference table from OurAirports for instant ICAO/IATA → coordinates, city, country, and timezone resolution.

| Field | Mongoose Type | Required | Constraints / Notes |
|---|---|---|---|
| `icao` | `String` | Yes | Unique uppercase 4-char ICAO code (`KJFK`, `EGLL`, `VIDP`) |
| `iata` | `String` | No | Uppercase 3-char IATA code (`JFK`, `LHR`, `DEL`) |
| `name` | `String` | Yes | Airport name |
| `city` | `String` | No | Municipality / city |
| `country` | `String` | Yes | ISO 3166-1 alpha-2 or country name |
| `lat` | `Number` | Yes | Latitude in decimal degrees |
| `lon` | `Number` | Yes | Longitude in decimal degrees |
| `timezone` | `String` | No | IANA timezone (e.g., `America/New_York`, `Asia/Kolkata`) |

**Indexes:**
- `{ icao: 1 }` (`unique: true`)
- `{ iata: 1 }` (`sparse: true`)

### Collection 4 (v2): `airline_assets` (`AirlineAsset`)
Maps ICAO 3-letter operator codes to airline display names and tail logo assets.

| Field | Mongoose Type | Required | Constraints / Notes |
|---|---|---|---|
| `operatorCode` | `String` | Yes | Unique uppercase ICAO 3-letter code (`AIC`, `EZY`, `BAW`) |
| `name` | `String` | Yes | Official airline / operator name |
| `tailLogoUrl` | `String` | No | Public SVG/PNG tail logo URL |

**Indexes:**
- `{ operatorCode: 1 }` (`unique: true`)

### Collection 5 (v2): `flight_history_caches` (`FlightHistoryCache`)
Caches recent/last flight legs per `icaoHex` with a 15-minute MongoDB TTL index.

| Field | Mongoose Type | Required | Constraints / Notes |
|---|---|---|---|
| `icaoHex` | `String` | Yes | Unique uppercase 6-char hex (`^[0-9A-F]{6}$`) |
| `flights` | `Array` | Yes | `[{ callsign, originIcao, originIata, originName, destinationIcao, destinationIata, destinationName, departureUtc, arrivalUtc, durationMinutes }]` |
| `expiresAt` | `Date` | Yes | `now + 15 minutes` |
| `createdAt` / `updatedAt` | `Date` | Auto | `timestamps: true` |

**Indexes:**
- `{ icaoHex: 1 }` (`unique: true`)
- `{ expiresAt: 1 }` with `{ expireAfterSeconds: 0 }` (TTL index)

---

## 5. v3 Collection (Active): `aircraft_models` (`AircraftModel`)
Master encyclopedia collection keyed by `slug` covering commercial airliners (`narrow_body`, `wide_body`, `regional`), `fighter_jet`, `military_transport`, and `helicopter` types, with filterable arrays for `airlines[]` and `airForces[]` plus numeric performance specs for side-by-side comparison.

| Field | Mongoose Type | Required | Constraints / Notes |
|---|---|---|---|
| `slug` | `String` | Yes | Unique lowercase slug (`airbus-a350-900`, `lockheed-martin-f-35a`) |
| `name` | `String` | Yes | Display model name (`A350-900`, `F-35A Lightning II`) |
| `manufacturer` | `String` | Yes | e.g., `Airbus`, `Boeing`, `Lockheed Martin`, `HAL` |
| `icaoTypeCode` | `String` | Yes | Uppercase ICAO type (`A359`, `F35`, `H64`) |
| `category` | `String` | Yes | Enum: `'commercial' \| 'fighter' \| 'military_support' \| 'helicopter'` |
| `bodyType` | `String` | Yes | Enum: `'narrow_body' \| 'wide_body' \| 'regional' \| 'supersonic_fighter' \| 'transport' \| 'rotorcraft'` |
| `airlines` | `[String]` | Yes | Commercial operators (`['Air India', 'Lufthansa']`) |
| `airForces` | `[String]` | Yes | Military operators (`['USAF', 'IAF', 'RAF']`) |
| `specs` | Subdocument | Yes | `{ maxSpeedKts, cruiseSpeedKts, rangeNm, serviceCeilingFt, lengthM, wingspanOrRotorM, mtowKg, capacityOrCrew, engines, firstFlightYear }` |
| `imageUrl` | `String` | No | Optional local/public preview image path |

**Indexes:**
- `{ slug: 1 }` (`unique: true`)
- `{ category: 1, bodyType: 1 }`
- `{ airlines: 1 }`
- `{ airForces: 1 }`
- `{ name: "text", manufacturer: "text", icaoTypeCode: "text" }`

---

## 6. v4 Collection (Active): `livery_assets` (`LiveryAsset`)
Maps `modelSlug` / `icaoTypeCode` to 3D airframe geometry configuration and airline/air-force livery color & texture packs.

| Field | Mongoose Type | Required | Constraints / Notes |
|---|---|---|---|
| `modelSlug` | `String` | Yes | Unique lowercase slug (`airbus-a350-900`, `airbus-a321neo`, `boeing-777-300er`, `dassault-rafale`) |
| `modelName` | `String` | Yes | Display name (`Airbus A350-900`) |
| `icaoTypeCode` | `String` | Yes | Uppercase ICAO type (`A359`) |
| `airframeShape` | `String` | Yes | Enum: `'wide_body' \| 'narrow_body' \| 'fighter'` |
| `meshUrl` | `String` | No | Optional CDN `.glb` URL |
| `defaultLiveryId` | `String` | Yes | Default active livery ID |
| `liveries` | `[Subdocument]` | Yes | `[{ id, airlineName, operatorCode, liveryName, primaryColor, accentColor, tailColor, engineColor, sampleReg, textureUrl, previewUrl }]` |

**Indexes:**
- `{ modelSlug: 1 }` (`unique: true`)
- `{ icaoTypeCode: 1 }`

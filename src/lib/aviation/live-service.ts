import { connectToDatabase } from "@/lib/db/mongoose";
import { AircraftCache } from "@/lib/db/models/AircraftCache";
import { Airport } from "@/lib/db/models/Airport";
import { AirlineAsset } from "@/lib/db/models/AirlineAsset";
import {
  FlightHistoryCache,
  type IFlightHistoryLeg,
} from "@/lib/db/models/FlightHistoryCache";
import { fetchLiveAdsbByHex } from "@/lib/aviation/adapters/adsblol";
import {
  fetchRouteByCallsign,
  type RouteAirportInfo,
} from "@/lib/aviation/adapters/adsbdb";

const HEX_PATTERN = /^[0-9A-F]{6}$/;
const FLIGHT_HISTORY_TTL_MS = 15 * 60 * 1000; // 15 minutes
const EARTH_RADIUS_NM = 3440.065;
let liveDbUnavailableUntil = 0;

async function tryConnectLiveDb(): Promise<boolean> {
  if (Date.now() <= liveDbUnavailableUntil) {
    return false;
  }
  try {
    await Promise.race([
      connectToDatabase(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Live DB timeout")), 800)
      ),
    ]);
    return true;
  } catch {
    liveDbUnavailableUntil = Date.now() + 60_000;
    return false;
  }
}

export interface LiveAirportSummary {
  icao: string;
  iata: string | null;
  name: string;
  city: string | null;
  lat: number | null;
  lon: number | null;
  timezone: string | null;
}

export interface LivePosition {
  lat: number;
  lon: number;
  altFt: number;
  groundSpeedKts: number;
  trackDeg: number;
  verticalRateFpm: number;
  squawk: string | null;
}

export interface LiveFlightInfo {
  callsign: string | null;
  origin: LiveAirportSummary | null;
  destination: LiveAirportSummary | null;
  departureUtc: string | null;
  etaUtc: string | null;
  progressPct: number | null;
}

export interface LiveAirframeInfo {
  yearBuilt: number | null;
  airframeAgeYears: number | null;
  operatorCode: string | null;
  operatorName: string | null;
  tailLogoUrl: string | null;
}

export interface LiveAircraftResponse {
  status: "ok";
  icaoHex: string;
  isLive: boolean;
  checkedAt: string;
  airframe: LiveAirframeInfo;
  position: LivePosition | null;
  flight: LiveFlightInfo | null;
  recentFlights: IFlightHistoryLeg[];
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes great-circle distance between two coordinates in nautical miles.
 */
export function haversineNm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_NM * c;
}

/**
 * Estimates flight progress percentage, departure UTC, and ETA UTC from live coordinates.
 */
export function computeFlightProgressAndEta(params: {
  currentLat: number;
  currentLon: number;
  groundSpeedKts: number;
  originLat: number | null;
  originLon: number | null;
  destLat: number | null;
  destLon: number | null;
  now?: Date;
}): {
  progressPct: number | null;
  departureUtc: string | null;
  etaUtc: string | null;
} {
  const {
    currentLat,
    currentLon,
    groundSpeedKts,
    originLat,
    originLon,
    destLat,
    destLon,
  } = params;
  const now = params.now ?? new Date();

  if (
    originLat === null ||
    originLon === null ||
    destLat === null ||
    destLon === null
  ) {
    return { progressPct: null, departureUtc: null, etaUtc: null };
  }

  const totalNm = haversineNm(originLat, originLon, destLat, destLon);
  if (totalNm < 1) {
    return { progressPct: 100, departureUtc: null, etaUtc: null };
  }

  const flownNm = haversineNm(originLat, originLon, currentLat, currentLon);
  const remainingNm = haversineNm(currentLat, currentLon, destLat, destLon);
  const rawPct = Math.round((flownNm / (flownNm + remainingNm)) * 100);
  const progressPct = Math.min(99, Math.max(1, rawPct));

  const effectiveSpeedKts = groundSpeedKts >= 80 ? groundSpeedKts : 430;
  const elapsedMs = (flownNm / effectiveSpeedKts) * 3600 * 1000;
  const remainingMs = (remainingNm / effectiveSpeedKts) * 3600 * 1000;

  return {
    progressPct,
    departureUtc: new Date(now.getTime() - elapsedMs).toISOString(),
    etaUtc: new Date(now.getTime() + remainingMs).toISOString(),
  };
}

async function enrichAirport(
  routeAirport: RouteAirportInfo | null,
  dbConnected: boolean
): Promise<LiveAirportSummary | null> {
  if (!routeAirport) return null;

  if (dbConnected) {
    const dbAirport = await Airport.findOne({ icao: routeAirport.icao }).lean();
    if (dbAirport) {
      return {
        icao: dbAirport.icao,
        iata: dbAirport.iata ?? routeAirport.iata,
        name: dbAirport.name,
        city: dbAirport.city ?? routeAirport.city,
        lat: dbAirport.lat,
        lon: dbAirport.lon,
        timezone: dbAirport.timezone ?? null,
      };
    }
  }

  return {
    icao: routeAirport.icao,
    iata: routeAirport.iata,
    name: routeAirport.name,
    city: routeAirport.city,
    lat: routeAirport.lat,
    lon: routeAirport.lon,
    timezone: null,
  };
}

function getE2EFixture(icaoHex: string): LiveAircraftResponse | null {
  if (process.env.TAILCHECK_E2E_FIXTURES !== "true") {
    return null;
  }

  const now = new Date();
  const checkedAt = now.toISOString();

  if (icaoHex === "4010EE") {
    return {
      status: "ok",
      icaoHex: "4010EE",
      isLive: true,
      checkedAt,
      airframe: {
        yearBuilt: 2018,
        airframeAgeYears: now.getUTCFullYear() - 2018,
        operatorCode: "EZY",
        operatorName: "easyJet Airline",
        tailLogoUrl: "https://images.kiwi.com/airlines/64/U2.png",
      },
      position: {
        lat: 45.6,
        lon: -35.2,
        altFt: 36000,
        groundSpeedKts: 465,
        trackDeg: 282,
        verticalRateFpm: 0,
        squawk: "4211",
      },
      flight: {
        callsign: "EZY123",
        origin: {
          icao: "EGLL",
          iata: "LHR",
          name: "London Heathrow Airport",
          city: "London",
          lat: 51.47,
          lon: -0.4543,
          timezone: "Europe/London",
        },
        destination: {
          icao: "KJFK",
          iata: "JFK",
          name: "John F. Kennedy International Airport",
          city: "New York",
          lat: 40.6413,
          lon: -73.7781,
          timezone: "America/New_York",
        },
        departureUtc: new Date(now.getTime() - 3 * 3600 * 1000).toISOString(),
        etaUtc: new Date(now.getTime() + 4 * 3600 * 1000).toISOString(),
        progressPct: 43,
      },
      recentFlights: [
        {
          callsign: "EZY122",
          originIcao: "LEPA",
          originIata: "PMI",
          originName: "Palma de Mallorca Airport",
          destinationIcao: "EGLL",
          destinationIata: "LHR",
          destinationName: "London Heathrow Airport",
          departureUtc: new Date(now.getTime() - 10 * 3600 * 1000).toISOString(),
          arrivalUtc: new Date(now.getTime() - 7.5 * 3600 * 1000).toISOString(),
          durationMinutes: 150,
        },
      ],
    };
  }

  return {
    status: "ok",
    icaoHex,
    isLive: false,
    checkedAt,
    airframe: {
      yearBuilt: 2015,
      airframeAgeYears: now.getUTCFullYear() - 2015,
      operatorCode: icaoHex === "AE01CE" ? null : "AIC",
      operatorName: icaoHex === "AE01CE" ? "USAF / US Military" : "Air India",
      tailLogoUrl:
        icaoHex === "AE01CE"
          ? null
          : "https://images.kiwi.com/airlines/64/AI.png",
    },
    position: null,
    flight: null,
    recentFlights: [
      {
        callsign: icaoHex === "AE01CE" ? "RCH401" : "AIC101",
        originIcao: "VIDP",
        originIata: "DEL",
        originName: "Indira Gandhi International Airport",
        destinationIcao: "EGLL",
        destinationIata: "LHR",
        destinationName: "London Heathrow Airport",
        departureUtc: new Date(now.getTime() - 20 * 3600 * 1000).toISOString(),
        arrivalUtc: new Date(now.getTime() - 11 * 3600 * 1000).toISOString(),
        durationMinutes: 540,
      },
    ],
  };
}

/**
 * Resolves live ADS-B telemetry, route origin/destination, ETA, airline tail logo,
 * airframe age, and recent flight history for a 6-character ICAO24 hex code.
 */
export async function getLiveAircraftStatus(
  rawHex: string
): Promise<LiveAircraftResponse> {
  const icaoHex = rawHex.trim().toUpperCase().replace(/^0X/, "");
  if (!HEX_PATTERN.test(icaoHex)) {
    throw new Error(`Invalid ICAO24 hex code: ${rawHex}`);
  }

  const fixture = getE2EFixture(icaoHex);
  if (fixture) {
    return fixture;
  }

  const dbConnected = await tryConnectLiveDb();

  const [cachedAircraft, historyDoc, telemetry] = await Promise.all([
    dbConnected
      ? AircraftCache.findOne({ lookupKey: `hex:${icaoHex}` }).lean()
      : Promise.resolve(null),
    dbConnected
      ? FlightHistoryCache.findOne({ icaoHex }).lean()
      : Promise.resolve(null),
    fetchLiveAdsbByHex(icaoHex),
  ]);

  const now = new Date();
  let recentFlights: IFlightHistoryLeg[] = historyDoc?.flights ?? [];

  const isLive = Boolean(telemetry && !telemetry.isOnGround);

  let route = null;
  if (isLive && telemetry?.callsign) {
    route = await fetchRouteByCallsign(telemetry.callsign);
  }

  const [origin, destination] = route
    ? await Promise.all([
        enrichAirport(route.origin, dbConnected),
        enrichAirport(route.destination, dbConnected),
      ])
    : [null, null];

  const operatorCode =
    cachedAircraft?.operatorCode ??
    route?.airlineIcao ??
    (telemetry?.callsign && /^[A-Z]{3}/.test(telemetry.callsign)
      ? telemetry.callsign.slice(0, 3)
      : null);

  const airlineAsset =
    dbConnected && operatorCode
      ? await AirlineAsset.findOne({ operatorCode }).lean()
      : null;

  const yearBuilt = telemetry?.yearBuilt ?? null;
  const airframeAgeYears =
    yearBuilt !== null ? Math.max(0, now.getUTCFullYear() - yearBuilt) : null;

  let flight: LiveFlightInfo | null = null;

  if (isLive && telemetry) {
    const progress = computeFlightProgressAndEta({
      currentLat: telemetry.lat,
      currentLon: telemetry.lon,
      groundSpeedKts: telemetry.groundSpeedKts,
      originLat: origin?.lat ?? null,
      originLon: origin?.lon ?? null,
      destLat: destination?.lat ?? null,
      destLon: destination?.lon ?? null,
      now,
    });

    flight = {
      callsign: telemetry.callsign,
      origin,
      destination,
      departureUtc: progress.departureUtc,
      etaUtc: progress.etaUtc,
      progressPct: progress.progressPct,
    };

    if (telemetry.callsign && origin && destination) {
      const activeLeg: IFlightHistoryLeg = {
        callsign: telemetry.callsign,
        originIcao: origin.icao,
        originIata: origin.iata ?? undefined,
        originName: origin.name,
        destinationIcao: destination.icao,
        destinationIata: destination.iata ?? undefined,
        destinationName: destination.name,
        departureUtc: progress.departureUtc ?? now.toISOString(),
        arrivalUtc: progress.etaUtc ?? undefined,
      };

      const deduped = [
        activeLeg,
        ...recentFlights.filter((leg) => leg.callsign !== activeLeg.callsign),
      ].slice(0, 5);

      recentFlights = deduped;

      if (dbConnected) {
        await FlightHistoryCache.findOneAndUpdate(
          { icaoHex },
          {
            $set: {
              icaoHex,
              flights: deduped,
              expiresAt: new Date(now.getTime() + FLIGHT_HISTORY_TTL_MS),
            },
          },
          { upsert: true }
        );
      }
    }
  }

  return {
    status: "ok",
    icaoHex,
    isLive,
    checkedAt: now.toISOString(),
    airframe: {
      yearBuilt,
      airframeAgeYears,
      operatorCode: operatorCode ?? null,
      operatorName:
        airlineAsset?.name ??
        cachedAircraft?.operator ??
        route?.airlineName ??
        null,
      tailLogoUrl: airlineAsset?.tailLogoUrl ?? null,
    },
    position:
      isLive && telemetry
        ? {
            lat: telemetry.lat,
            lon: telemetry.lon,
            altFt: telemetry.altFt,
            groundSpeedKts: telemetry.groundSpeedKts,
            trackDeg: telemetry.trackDeg,
            verticalRateFpm: telemetry.verticalRateFpm,
            squawk: telemetry.squawk,
          }
        : null,
    flight,
    recentFlights,
  };
}

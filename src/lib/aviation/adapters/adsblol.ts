import { z } from "zod";
import { env } from "@/lib/env";

const HEX_PATTERN = /^[0-9A-F]{6}$/;
const USER_AGENT = "Tailcheck.io/1.0 (+https://tailcheck.io)";

const AdsblolAircraftSchema = z.object({
  hex: z.string().nullish(),
  flight: z.string().nullish(),
  r: z.string().nullish(),
  t: z.string().nullish(),
  desc: z.string().nullish(),
  year: z.union([z.string(), z.number()]).nullish(),
  lat: z.number().nullish(),
  lon: z.number().nullish(),
  alt_baro: z.union([z.number(), z.string()]).nullish(),
  alt_geom: z.number().nullish(),
  gs: z.number().nullish(),
  track: z.number().nullish(),
  baro_rate: z.number().nullish(),
  squawk: z.string().nullish(),
});

const AdsblolResponseSchema = z.object({
  ac: z.array(AdsblolAircraftSchema).nullish(),
});

export interface LiveAdsbTelemetry {
  icaoHex: string;
  callsign: string | null;
  registration: string | null;
  icaoTypeCode: string | null;
  yearBuilt: number | null;
  lat: number;
  lon: number;
  altFt: number;
  groundSpeedKts: number;
  trackDeg: number;
  verticalRateFpm: number;
  squawk: string | null;
  isOnGround: boolean;
}

function parseYearBuilt(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  const parsed = typeof raw === "number" ? raw : Number.parseInt(raw.trim(), 10);
  const currentYear = new Date().getUTCFullYear();
  if (!Number.isFinite(parsed) || parsed < 1903 || parsed > currentYear + 1) {
    return null;
  }
  return parsed;
}

/**
 * Fetches real-time ADS-B state vector for an aircraft by 6-char ICAO24 hex from adsb.lol.
 */
export async function fetchLiveAdsbByHex(
  icaoHex: string
): Promise<LiveAdsbTelemetry | null> {
  const normalizedHex = icaoHex.trim().toUpperCase();
  if (!HEX_PATTERN.test(normalizedHex)) {
    return null;
  }

  return fetchLiveAdsbFromUrl(
    `https://api.adsb.lol/v2/hex/${encodeURIComponent(normalizedHex)}`,
    normalizedHex
  );
}

/**
 * Fetches real-time ADS-B state vector for an aircraft by tail registration from adsb.lol.
 * Useful for newly delivered airframes (e.g., Indian VT- fleet) not yet indexed by hexdb.io.
 */
export async function fetchLiveAdsbByReg(
  registration: string
): Promise<LiveAdsbTelemetry | null> {
  const normalizedReg = registration.trim().toUpperCase();
  if (!/^[A-Z0-9-]{2,12}$/.test(normalizedReg)) {
    return null;
  }

  return fetchLiveAdsbFromUrl(
    `https://api.adsb.lol/v2/reg/${encodeURIComponent(normalizedReg)}`
  );
}

async function fetchLiveAdsbFromUrl(
  url: string,
  expectedHex?: string
): Promise<LiveAdsbTelemetry | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(env.UPSTREAM_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        "User-Agent": USER_AGENT,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const json: unknown = await response.json();
    const parsed = AdsblolResponseSchema.safeParse(json);
    if (!parsed.success || !parsed.data.ac || parsed.data.ac.length === 0) {
      return null;
    }

    const ac = parsed.data.ac[0];
    if (typeof ac.lat !== "number" || typeof ac.lon !== "number") {
      return null;
    }

    const resolvedHex = (expectedHex ?? ac.hex ?? "").trim().toUpperCase();
    if (!HEX_PATTERN.test(resolvedHex)) {
      return null;
    }

    const isOnGround = ac.alt_baro === "ground";
    const altFt =
      typeof ac.alt_baro === "number"
        ? Math.round(ac.alt_baro)
        : typeof ac.alt_geom === "number"
          ? Math.round(ac.alt_geom)
          : 0;

    const callsign = ac.flight ? ac.flight.trim().toUpperCase() || null : null;

    return {
      icaoHex: resolvedHex,
      callsign,
      registration: ac.r ? ac.r.trim().toUpperCase() || null : null,
      icaoTypeCode: ac.t ? ac.t.trim().toUpperCase() || null : null,
      yearBuilt: parseYearBuilt(ac.year),
      lat: ac.lat,
      lon: ac.lon,
      altFt,
      groundSpeedKts: typeof ac.gs === "number" ? Math.round(ac.gs) : 0,
      trackDeg: typeof ac.track === "number" ? Math.round(ac.track) : 0,
      verticalRateFpm:
        typeof ac.baro_rate === "number" ? Math.round(ac.baro_rate) : 0,
      squawk: ac.squawk ? ac.squawk.trim() || null : null,
      isOnGround,
    };
  } catch {
    return null;
  }
}

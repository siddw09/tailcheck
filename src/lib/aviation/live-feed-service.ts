import { z } from "zod";
import { env } from "@/lib/env";

const USER_AGENT = "Tailcheck.io/1.0 (+https://tailcheck.io)";
const CACHE_TTL_MS = 15_000; // 15 seconds server cache
const MAX_AIRCRAFT = 120;

const HubPointSchema = z.object({
  hex: z.string().nullish(),
  flight: z.string().nullish(),
  r: z.string().nullish(),
  t: z.string().nullish(),
  lat: z.number().nullish(),
  lon: z.number().nullish(),
  alt_baro: z.union([z.number(), z.string()]).nullish(),
  alt_geom: z.number().nullish(),
  gs: z.number().nullish(),
  track: z.number().nullish(),
});

const HubResponseSchema = z.object({
  ac: z.array(HubPointSchema).nullish(),
});

export interface LiveFeedAircraft {
  icaoHex: string;
  callsign: string | null;
  registration: string | null;
  type: string | null;
  lat: number;
  lon: number;
  altFt: number;
  speedKts: number;
  heading: number;
}

export interface LiveFeedResponse {
  status: "ok";
  fetchedAt: string;
  source: "adsb.lol" | "cache" | "fixture";
  count: number;
  aircraft: LiveFeedAircraft[];
}

const GLOBAL_HUBS: Array<{ name: string; lat: number; lon: number; dist: number }> = [
  { name: "London", lat: 51.47, lon: -0.4543, dist: 250 },
  { name: "New Delhi", lat: 28.5562, lon: 77.1, dist: 250 },
  { name: "Mumbai", lat: 19.0896, lon: 72.8656, dist: 250 },
  { name: "New York", lat: 40.6413, lon: -73.7781, dist: 250 },
  { name: "Dubai", lat: 25.2532, lon: 55.3657, dist: 250 },
  { name: "Singapore", lat: 1.3644, lon: 103.9915, dist: 250 },
  { name: "Tokyo", lat: 35.5494, lon: 139.7798, dist: 250 },
];

let cachedFeed: { data: LiveFeedResponse; expiresAt: number } | null = null;

function getE2EFeedFixture(): LiveFeedResponse | null {
  if (process.env.TAILCHECK_E2E_FIXTURES !== "true") {
    return null;
  }

  const aircraft: LiveFeedAircraft[] = [
    {
      icaoHex: "4010EE",
      callsign: "EZY123",
      registration: "G-EZBZ",
      type: "A319",
      lat: 51.15,
      lon: 0.12,
      altFt: 36000,
      speedKts: 465,
      heading: 282,
    },
    {
      icaoHex: "8015F7",
      callsign: "AIC161",
      registration: "VT-JRA",
      type: "A359",
      lat: 28.65,
      lon: 77.22,
      altFt: 38000,
      speedKts: 488,
      heading: 305,
    },
    {
      icaoHex: "80149B",
      callsign: "IGO957M",
      registration: "VT-ILW",
      type: "A21N",
      lat: 18.8,
      lon: 73.1,
      altFt: 29550,
      speedKts: 457,
      heading: 332,
    },
    {
      icaoHex: "40621D",
      callsign: "BAW117",
      registration: "G-STBC",
      type: "B77W",
      lat: 45.2,
      lon: -32.4,
      altFt: 37000,
      speedKts: 492,
      heading: 270,
    },
    {
      icaoHex: "A0F123",
      callsign: "DAL401",
      registration: "N501DN",
      type: "A359",
      lat: 40.7,
      lon: -73.8,
      altFt: 34000,
      speedKts: 470,
      heading: 75,
    },
    {
      icaoHex: "8963A1",
      callsign: "UAE201",
      registration: "A6-EVS",
      type: "A388",
      lat: 25.4,
      lon: 55.1,
      altFt: 40000,
      speedKts: 505,
      heading: 315,
    },
    {
      icaoHex: "76CC81",
      callsign: "SIA308",
      registration: "9V-SMA",
      type: "A359",
      lat: 1.9,
      lon: 103.5,
      altFt: 39000,
      speedKts: 490,
      heading: 320,
    },
  ];

  return {
    status: "ok",
    fetchedAt: new Date().toISOString(),
    source: "fixture",
    count: aircraft.length,
    aircraft,
  };
}

export function normalizeHubAircraft(
  rawList: z.infer<typeof HubPointSchema>[]
): LiveFeedAircraft[] {
  const seen = new Set<string>();
  const out: LiveFeedAircraft[] = [];

  for (const ac of rawList) {
    const hex = ac.hex?.trim().toUpperCase() ?? "";
    if (!/^[0-9A-F]{6}$/.test(hex) || seen.has(hex)) continue;
    if (typeof ac.lat !== "number" || typeof ac.lon !== "number") continue;
    if (ac.alt_baro === "ground") continue;

    const altFt =
      typeof ac.alt_baro === "number"
        ? Math.round(ac.alt_baro)
        : typeof ac.alt_geom === "number"
          ? Math.round(ac.alt_geom)
          : 0;

    if (altFt <= 0) continue;

    seen.add(hex);
    out.push({
      icaoHex: hex,
      callsign: ac.flight ? ac.flight.trim().toUpperCase() || null : null,
      registration: ac.r ? ac.r.trim().toUpperCase() || null : null,
      type: ac.t ? ac.t.trim().toUpperCase() || null : null,
      lat: ac.lat,
      lon: ac.lon,
      altFt,
      speedKts: typeof ac.gs === "number" ? Math.round(ac.gs) : 0,
      heading: typeof ac.track === "number" ? Math.round(ac.track) : 0,
    });
  }

  return out;
}

export function resetLiveFeedCache(): void {
  cachedFeed = null;
}

/**
 * Fetches active airborne aircraft across major global hubs from adsb.lol with a 15s cache.
 */
export async function getLiveWorldFeed(): Promise<LiveFeedResponse> {
  const fixture = getE2EFeedFixture();
  if (fixture) {
    return fixture;
  }

  const now = Date.now();
  if (cachedFeed && cachedFeed.expiresAt > now) {
    return {
      ...cachedFeed.data,
      source: "cache",
    };
  }

  const hubResults = await Promise.allSettled(
    GLOBAL_HUBS.map(async (hub) => {
      const url = `https://api.adsb.lol/v2/point/${hub.lat}/${hub.lon}/${hub.dist}`;
      const res = await fetch(url, {
        signal: AbortSignal.timeout(env.UPSTREAM_TIMEOUT_MS),
        headers: {
          Accept: "application/json",
          "User-Agent": USER_AGENT,
        },
        cache: "no-store",
      });
      if (!res.ok) return [];
      const json: unknown = await res.json();
      const parsed = HubResponseSchema.safeParse(json);
      return parsed.success && parsed.data.ac ? parsed.data.ac : [];
    })
  );

  // Interleave hub results so the top 6-7 aircraft span multiple global regions
  const buckets: LiveFeedAircraft[][] = [];
  const globalSeen = new Set<string>();

  for (const res of hubResults) {
    if (res.status !== "fulfilled") continue;
    const normalized = normalizeHubAircraft(res.value)
      .filter((a) => {
        if (globalSeen.has(a.icaoHex)) return false;
        globalSeen.add(a.icaoHex);
        return true;
      })
      .sort((a, b) => (b.callsign ? 1 : 0) - (a.callsign ? 1 : 0) || b.altFt - a.altFt);
    if (normalized.length > 0) {
      buckets.push(normalized);
    }
  }

  const aircraft: LiveFeedAircraft[] = [];
  let round = 0;
  while (aircraft.length < MAX_AIRCRAFT) {
    let added = false;
    for (const bucket of buckets) {
      const item = bucket[round];
      if (item) {
        aircraft.push(item);
        added = true;
        if (aircraft.length >= MAX_AIRCRAFT) break;
      }
    }
    if (!added) break;
    round += 1;
  }

  const payload: LiveFeedResponse = {
    status: "ok",
    fetchedAt: new Date(now).toISOString(),
    source: "adsb.lol",
    count: aircraft.length,
    aircraft,
  };

  if (aircraft.length > 0) {
    cachedFeed = { data: payload, expiresAt: now + CACHE_TTL_MS };
  }

  return payload;
}

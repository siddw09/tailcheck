import { z } from "zod";
import { env } from "@/lib/env";

const CALLSIGN_PATTERN = /^[A-Z0-9]{2,10}$/;
const USER_AGENT = "Tailcheck.io/1.0 (+https://tailcheck.io)";

const AdsbdbAirportSchema = z.object({
  icao_code: z.string().nullish(),
  iata_code: z.string().nullish(),
  name: z.string().nullish(),
  municipality: z.string().nullish(),
  country_iso_name: z.string().nullish(),
  latitude: z.number().nullish(),
  longitude: z.number().nullish(),
});

const AdsbdbResponseSchema = z.object({
  response: z
    .object({
      flightroute: z
        .object({
          callsign: z.string().nullish(),
          airline: z
            .object({
              name: z.string().nullish(),
              icao: z.string().nullish(),
              iata: z.string().nullish(),
            })
            .nullish(),
          origin: AdsbdbAirportSchema.nullish(),
          destination: AdsbdbAirportSchema.nullish(),
        })
        .nullish(),
    })
    .nullish(),
});

export interface RouteAirportInfo {
  icao: string;
  iata: string | null;
  name: string;
  city: string | null;
  country: string | null;
  lat: number | null;
  lon: number | null;
}

export interface CallsignRouteResult {
  callsign: string;
  airlineName: string | null;
  airlineIcao: string | null;
  origin: RouteAirportInfo | null;
  destination: RouteAirportInfo | null;
}

function mapAirport(
  raw: z.infer<typeof AdsbdbAirportSchema> | null | undefined
): RouteAirportInfo | null {
  if (!raw?.icao_code) return null;
  const icao = raw.icao_code.trim().toUpperCase();
  if (!icao) return null;

  return {
    icao,
    iata: raw.iata_code ? raw.iata_code.trim().toUpperCase() || null : null,
    name: raw.name?.trim() || icao,
    city: raw.municipality?.trim() || null,
    country: raw.country_iso_name?.trim().toUpperCase() || null,
    lat: typeof raw.latitude === "number" ? raw.latitude : null,
    lon: typeof raw.longitude === "number" ? raw.longitude : null,
  };
}

/**
 * Resolves a flight callsign to origin/destination airports and airline info via adsbdb.com.
 */
export async function fetchRouteByCallsign(
  callsign: string
): Promise<CallsignRouteResult | null> {
  const normalized = callsign.trim().toUpperCase();
  if (!CALLSIGN_PATTERN.test(normalized)) {
    return null;
  }

  try {
    const url = `https://api.adsbdb.com/v0/callsign/${encodeURIComponent(normalized)}`;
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
    const parsed = AdsbdbResponseSchema.safeParse(json);
    const route = parsed.success ? parsed.data.response?.flightroute : null;
    if (!route) {
      return null;
    }

    return {
      callsign: route.callsign?.trim().toUpperCase() || normalized,
      airlineName: route.airline?.name?.trim() || null,
      airlineIcao: route.airline?.icao?.trim().toUpperCase() || null,
      origin: mapAirport(route.origin),
      destination: mapAirport(route.destination),
    };
  } catch {
    return null;
  }
}

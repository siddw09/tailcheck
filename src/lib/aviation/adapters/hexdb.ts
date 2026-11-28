import { z } from "zod";
import { env } from "@/lib/env";
import type { QueryType } from "@/lib/aviation/normalize";

const UPSTREAM_TIMEOUT_MS = env.UPSTREAM_TIMEOUT_MS;
const HEX_PATTERN = /^[0-9A-F]{6}$/;
const SAFE_QUERY_PATTERN = /^[A-Z0-9-]{2,12}$/;

const HexdbAircraftPayloadSchema = z.object({
  ModeS: z.string().nullish(),
  Registration: z.string().nullish(),
  Manufacturer: z.string().nullish(),
  ICAOTypeCode: z.string().nullish(),
  Type: z.string().nullish(),
  RegisteredOwners: z.string().nullish(),
  OperatorFlagCode: z.string().nullish(),
});

const HexTextSchema = z
  .string()
  .transform((val) => val.trim().toUpperCase())
  .refine((val) => HEX_PATTERN.test(val), {
    error: "Invalid hex returned from hexdb",
  });

export interface HexdbAircraftResult {
  icaoHex: string;
  registration: string | null;
  manufacturer: string | null;
  model: string | null;
  icaoTypeCode: string | null;
  operator: string | null;
  operatorCode: string | null;
}

function cleanText(val: string | null | undefined): string | null {
  if (!val) return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Resolves a national tail registration to a 6-character ICAO24 hex via hexdb.io.
 */
export async function fetchHexByRegistration(
  registration: string
): Promise<string | null> {
  const normalized = registration.trim().toUpperCase();
  if (!SAFE_QUERY_PATTERN.test(normalized)) {
    return null;
  }

  try {
    const url = `https://hexdb.io/reg-hex?reg=${encodeURIComponent(normalized)}`;
    const response = await fetch(url, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: { Accept: "text/plain" },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const text = await response.text();
    const parsed = HexTextSchema.safeParse(text);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * Fetches aircraft metadata from hexdb.io by 6-character ICAO24 hex code.
 */
export async function fetchHexdbByHex(
  icaoHex: string
): Promise<HexdbAircraftResult | null> {
  const normalizedHex = icaoHex.trim().toUpperCase();
  if (!HEX_PATTERN.test(normalizedHex)) {
    return null;
  }

  try {
    const url = `https://hexdb.io/api/v1/aircraft/${encodeURIComponent(normalizedHex)}`;
    const response = await fetch(url, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const json: unknown = await response.json();
    const parsed = HexdbAircraftPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return null;
    }

    const data = parsed.data;
    const modeS = cleanText(data.ModeS)?.toUpperCase() ?? normalizedHex;
    const reg = cleanText(data.Registration)?.toUpperCase() ?? null;
    const manufacturer = cleanText(data.Manufacturer);
    const model = cleanText(data.Type);
    const icaoTypeCode = cleanText(data.ICAOTypeCode)?.toUpperCase() ?? null;
    const operator = cleanText(data.RegisteredOwners);
    const operatorCode = cleanText(data.OperatorFlagCode)?.toUpperCase() ?? null;

    // Treat completely empty payload as not found
    if (!reg && !manufacturer && !model && !icaoTypeCode && !operator) {
      return null;
    }

    return {
      icaoHex: HEX_PATTERN.test(modeS) ? modeS : normalizedHex,
      registration: reg,
      manufacturer,
      model,
      icaoTypeCode,
      operator,
      operatorCode,
    };
  } catch {
    return null;
  }
}

/**
 * Unified hexdb.io lookup for either hex or registration queries.
 */
export async function fetchAircraftFromHexdb(
  query: string,
  queryType: QueryType
): Promise<HexdbAircraftResult | null> {
  if (queryType === "hex") {
    return fetchHexdbByHex(query);
  }

  const resolvedHex = await fetchHexByRegistration(query);
  if (!resolvedHex) {
    return null;
  }

  const aircraft = await fetchHexdbByHex(resolvedHex);
  if (!aircraft) {
    return null;
  }

  return {
    ...aircraft,
    registration: aircraft.registration ?? query.trim().toUpperCase(),
  };
}

import { z } from "zod";

export type QueryType = "hex" | "registration";

export interface NormalizedQuery {
  query: string;
  queryType: QueryType;
  lookupKey: string;
}

export type NormalizeResult =
  | { ok: true; data: NormalizedQuery }
  | { ok: false; error: string };

const INVALID_INPUT_MESSAGE =
  "Enter a valid 6-character ICAO hex or tail registration.";

const HEX_PATTERN = /^[0-9A-F]{6}$/;
const VALID_QUERY_PATTERN = /^[A-Z0-9-]{2,12}$/;

export const aircraftQuerySchema = z
  .string({ error: INVALID_INPUT_MESSAGE })
  .transform((val) => val.trim().toUpperCase().replace(/^0X/, ""))
  .refine((val) => VALID_QUERY_PATTERN.test(val), {
    error: INVALID_INPUT_MESSAGE,
  });

/**
 * Normalizes and validates an aircraft lookup query (ICAO24 hex or tail registration).
 * Trims whitespace, uppercases, strips optional leading `0x`, validates against
 * `/^[A-Z0-9-]{2,12}$/`, and classifies 6-char `[0-9A-F]{6}` as `hex`.
 */
export function normalizeAircraftQuery(raw: unknown): NormalizeResult {
  const parsed = aircraftQuerySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? INVALID_INPUT_MESSAGE,
    };
  }

  const query = parsed.data;
  const queryType: QueryType = HEX_PATTERN.test(query) ? "hex" : "registration";
  const prefix = queryType === "hex" ? "hex" : "reg";

  return {
    ok: true,
    data: {
      query,
      queryType,
      lookupKey: `${prefix}:${query}`,
    },
  };
}

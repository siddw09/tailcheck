import { connectToDatabase } from "@/lib/db/mongoose";
import {
  AircraftCache,
  type IAircraftPhoto,
} from "@/lib/db/models/AircraftCache";
import type { NormalizedQuery, QueryType } from "@/lib/aviation/normalize";
import { resolveHexAllocation } from "@/lib/aviation/hex-allocation";
import { fetchAircraftFromHexdb } from "@/lib/aviation/adapters/hexdb";
import { fetchLiveAdsbByReg } from "@/lib/aviation/adapters/adsblol";
import { fetchPlanespottersPhoto } from "@/lib/aviation/adapters/planespotters";

export const FOUND_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const PARTIAL_HEX_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
export const NOT_FOUND_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

export interface AircraftDto {
  icaoHex: string | null;
  registration: string | null;
  operator: string | null;
  operatorCode: string | null;
  country: string | null;
  countryCode: string | null;
  isMilitary: boolean;
  manufacturer: string | null;
  model: string | null;
  icaoTypeCode: string | null;
  photo: IAircraftPhoto | null;
}

export type LookupResponse =
  | {
      status: "found";
      queryType: QueryType;
      source: "cache" | "upstream";
      aircraft: AircraftDto;
    }
  | {
      status: "partial_hex_match";
      queryType: QueryType;
      source: "cache" | "icao_prefix_fallback";
      aircraft: AircraftDto;
    }
  | {
      status: "not_found";
      error: string;
    };

function mapDocToDto(doc: {
  icaoHex?: string | null;
  registration?: string | null;
  operator?: string | null;
  operatorCode?: string | null;
  country?: string | null;
  countryCode?: string | null;
  isMilitary: boolean;
  manufacturer?: string | null;
  model?: string | null;
  icaoTypeCode?: string | null;
  photo?: IAircraftPhoto | null;
}): AircraftDto {
  return {
    icaoHex: doc.icaoHex ?? null,
    registration: doc.registration ?? null,
    operator: doc.operator ?? null,
    operatorCode: doc.operatorCode ?? null,
    country: doc.country ?? null,
    countryCode: doc.countryCode ?? null,
    isMilitary: doc.isMilitary,
    manufacturer: doc.manufacturer ?? null,
    model: doc.model ?? null,
    icaoTypeCode: doc.icaoTypeCode ?? null,
    photo: doc.photo
      ? {
          thumbnailUrl: doc.photo.thumbnailUrl,
          largeUrl: doc.photo.largeUrl,
          link: doc.photo.link,
          photographer: doc.photo.photographer,
        }
      : null,
  };
}

function getE2EFixture(
  normalized: NormalizedQuery
): LookupResponse | null {
  if (process.env.TAILCHECK_E2E_FIXTURES !== "true") {
    return null;
  }

  if (normalized.lookupKey === "reg:G-EZBZ" || normalized.lookupKey === "hex:4010EE") {
    return {
      status: "found",
      queryType: normalized.queryType,
      source: "cache",
      aircraft: {
        icaoHex: "4010EE",
        registration: "G-EZBZ",
        operator: "easyJet Airline",
        operatorCode: "EZY",
        country: "United Kingdom",
        countryCode: "GB",
        isMilitary: false,
        manufacturer: "Airbus",
        model: "A319 111",
        icaoTypeCode: "A319",
        photo: {
          thumbnailUrl: "https://t.planespotters.net/photo/12345/thumb.jpg",
          largeUrl: "https://t.planespotters.net/photo/12345/large.jpg",
          link: "https://www.planespotters.net/photo/12345",
          photographer: "John Doe",
        },
      },
    };
  }

  if (normalized.lookupKey === "hex:AE01CE") {
    return {
      status: "partial_hex_match",
      queryType: "hex",
      source: "icao_prefix_fallback",
      aircraft: {
        icaoHex: "AE01CE",
        registration: null,
        operator: "USAF / US Military",
        operatorCode: null,
        country: "United States",
        countryCode: "US",
        isMilitary: true,
        manufacturer: null,
        model: null,
        icaoTypeCode: null,
        photo: null,
      },
    };
  }

  return {
    status: "not_found",
    error: "No aircraft or allocation block matched.",
  };
}

/**
 * Cache-first aircraft lookup service backed by MongoDB (`AircraftCache`),
 * upstream `hexdb.io` + `Planespotters.net` adapters, and local ICAO hex-block fallback.
 */
export async function lookupAircraft(
  normalized: NormalizedQuery
): Promise<LookupResponse> {
  const e2eFixture = getE2EFixture(normalized);
  if (e2eFixture) {
    return e2eFixture;
  }

  await connectToDatabase();

  const now = new Date();
  const cached = await AircraftCache.findOne({
    lookupKey: normalized.lookupKey,
    expiresAt: { $gt: now },
  }).lean();

  if (cached) {
    if (cached.status === "not_found") {
      return {
        status: "not_found",
        error: "No aircraft or allocation block matched.",
      };
    }

    if (cached.status === "partial_hex_match") {
      return {
        status: "partial_hex_match",
        queryType: normalized.queryType,
        source: "cache",
        aircraft: mapDocToDto(cached),
      };
    }

    if (!cached.country && cached.icaoHex) {
      const allocation = await resolveHexAllocation(cached.icaoHex);
      if (allocation) {
        cached.country = allocation.country;
        cached.countryCode = allocation.countryCode;
        cached.isMilitary = allocation.isMilitary;
      }
    }

    return {
      status: "found",
      queryType: normalized.queryType,
      source: "cache",
      aircraft: mapDocToDto(cached),
    };
  }

  // Cache miss: query hexdb.io
  const hexdbData = await fetchAircraftFromHexdb(
    normalized.query,
    normalized.queryType
  );

  if (hexdbData) {
    const icaoHex = hexdbData.icaoHex;
    const registration =
      hexdbData.registration ??
      (normalized.queryType === "registration" ? normalized.query : null);

    const [photo, allocation] = await Promise.all([
      fetchPlanespottersPhoto(icaoHex, registration),
      resolveHexAllocation(icaoHex),
    ]);

    const record = {
      lookupKey: normalized.lookupKey,
      icaoHex,
      registration: registration ?? undefined,
      status: "found" as const,
      operator: hexdbData.operator ?? undefined,
      operatorCode: hexdbData.operatorCode ?? undefined,
      country: allocation?.country ?? undefined,
      countryCode: allocation?.countryCode ?? undefined,
      isMilitary: allocation?.isMilitary ?? false,
      manufacturer: hexdbData.manufacturer ?? undefined,
      model: hexdbData.model ?? undefined,
      icaoTypeCode: hexdbData.icaoTypeCode ?? undefined,
      photo: photo ?? undefined,
      source: "hexdb+planespotters" as const,
      expiresAt: new Date(Date.now() + FOUND_TTL_MS),
    };

    await AircraftCache.updateOne(
      { lookupKey: normalized.lookupKey },
      { $set: record },
      { upsert: true }
    );

    return {
      status: "found",
      queryType: normalized.queryType,
      source: "upstream",
      aircraft: mapDocToDto(record),
    };
  }

  // Fallback for live/newly-delivered registrations (e.g., Indian VT- fleet) missing from hexdb.io
  if (normalized.queryType === "registration") {
    const adsbReg = await fetchLiveAdsbByReg(normalized.query);
    if (adsbReg) {
      const registration = adsbReg.registration ?? normalized.query;
      const [photo, allocation] = await Promise.all([
        fetchPlanespottersPhoto(adsbReg.icaoHex, registration),
        resolveHexAllocation(adsbReg.icaoHex),
      ]);

      const operatorCode =
        adsbReg.callsign && /^[A-Z]{3}/.test(adsbReg.callsign)
          ? adsbReg.callsign.slice(0, 3)
          : undefined;

      const record = {
        lookupKey: normalized.lookupKey,
        icaoHex: adsbReg.icaoHex,
        registration,
        status: "found" as const,
        operator: allocation?.country
          ? `${allocation.country} Registry`
          : undefined,
        operatorCode,
        country: allocation?.country ?? undefined,
        countryCode: allocation?.countryCode ?? undefined,
        isMilitary: allocation?.isMilitary ?? false,
        icaoTypeCode: adsbReg.icaoTypeCode ?? undefined,
        photo: photo ?? undefined,
        source: "hexdb+planespotters" as const,
        expiresAt: new Date(Date.now() + FOUND_TTL_MS),
      };

      await AircraftCache.updateOne(
        { lookupKey: normalized.lookupKey },
        { $set: record },
        { upsert: true }
      );

      return {
        status: "found",
        queryType: normalized.queryType,
        source: "upstream",
        aircraft: mapDocToDto(record),
      };
    }
  }

  // Civil lookup returned nothing: try military/country hex block fallback for hex queries
  if (normalized.queryType === "hex") {
    const [allocation, photo] = await Promise.all([
      resolveHexAllocation(normalized.query),
      fetchPlanespottersPhoto(normalized.query, null),
    ]);
    if (allocation) {
      const record = {
        lookupKey: normalized.lookupKey,
        icaoHex: normalized.query,
        status: "partial_hex_match" as const,
        operator: allocation.notes ?? allocation.country,
        country: allocation.country,
        countryCode: allocation.countryCode,
        isMilitary: allocation.isMilitary,
        photo: photo ?? undefined,
        source: "icao_prefix_fallback" as const,
        expiresAt: new Date(Date.now() + PARTIAL_HEX_TTL_MS),
      };

      await AircraftCache.updateOne(
        { lookupKey: normalized.lookupKey },
        { $set: record },
        { upsert: true }
      );

      return {
        status: "partial_hex_match",
        queryType: normalized.queryType,
        source: "icao_prefix_fallback",
        aircraft: mapDocToDto(record),
      };
    }
  }

  // Negative cache entry (6h TTL)
  await AircraftCache.updateOne(
    { lookupKey: normalized.lookupKey },
    {
      $set: {
        lookupKey: normalized.lookupKey,
        status: "not_found",
        isMilitary: false,
        source: "none",
        expiresAt: new Date(Date.now() + NOT_FOUND_TTL_MS),
      },
    },
    { upsert: true }
  );

  return {
    status: "not_found",
    error: "No aircraft or allocation block matched.",
  };
}

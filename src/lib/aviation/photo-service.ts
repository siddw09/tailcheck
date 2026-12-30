import { connectToDatabase } from "@/lib/db/mongoose";
import { AircraftPhotoCache } from "@/lib/db/models/AircraftPhotoCache";
import { AircraftModel } from "@/lib/db/models/AircraftModel";
import type { IAircraftPhoto } from "@/lib/db/models/AircraftCache";
import { SEED_AIRCRAFT_MODELS } from "@/lib/db/seed-aircraft-catalog";
import { fetchPlanespottersPhoto } from "@/lib/aviation/adapters/planespotters";

const PLANESPOTTERS_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MODEL_FALLBACK_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MISS_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

export interface AircraftPhotoQuery {
  hex?: string | null;
  reg?: string | null;
  type?: string | null;
}

export interface AircraftModelFallbackDto {
  name: string;
  icaoTypeCode: string;
  imageUrl: string;
}

export interface AircraftPhotoResponse {
  status: "ok";
  source: "planespotters" | "model_fallback" | "none";
  cached: boolean;
  photo: IAircraftPhoto | null;
  modelFallback: AircraftModelFallbackDto | null;
}

let dbUnavailableUntil = 0;

function normalizeInput(q: AircraftPhotoQuery) {
  const hex = q.hex?.trim().toUpperCase().replace(/^0X/, "") || null;
  const reg = q.reg?.trim().toUpperCase() || null;
  const type = q.type?.trim().toUpperCase() || null;
  return {
    hex: hex && /^[0-9A-F]{6}$/.test(hex) ? hex : null,
    reg: reg && /^[A-Z0-9-]{2,12}$/.test(reg) ? reg : null,
    type: type && /^[A-Z0-9]{2,6}$/.test(type) ? type : null,
  };
}

function buildCacheKey(hex: string | null, reg: string | null, type: string | null): string {
  return `photo:${hex ?? "-"}:${reg ?? "-"}:${type ?? "-"}`;
}

async function resolveModelFallbackPhoto(
  icaoTypeCode: string
): Promise<AircraftModelFallbackDto | null> {
  const normalizedType = icaoTypeCode.trim().toUpperCase();

  if (process.env.MONGODB_URI && Date.now() > dbUnavailableUntil) {
    try {
      await Promise.race([
        connectToDatabase(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("DB timeout")), 1000)
        ),
      ]);
      const doc = await AircraftModel.findOne({
        icaoTypeCode: normalizedType,
        imageUrl: { $exists: true, $ne: "" },
      })
        .select({ name: 1, icaoTypeCode: 1, imageUrl: 1 })
        .lean<{ name: string; icaoTypeCode: string; imageUrl?: string } | null>();

      if (doc?.imageUrl) {
        return {
          name: doc.name,
          icaoTypeCode: doc.icaoTypeCode,
          imageUrl: doc.imageUrl,
        };
      }
    } catch {
      dbUnavailableUntil = Date.now() + 60_000;
    }
  }

  // Deterministic fallback against generated catalog seed data
  const seedMatch = SEED_AIRCRAFT_MODELS.find(
    (m) =>
      m.icaoTypeCode.toUpperCase() === normalizedType &&
      typeof m.imageUrl === "string" &&
      m.imageUrl.length > 0
  );
  if (seedMatch?.imageUrl) {
    return {
      name: seedMatch.name,
      icaoTypeCode: seedMatch.icaoTypeCode,
      imageUrl: seedMatch.imageUrl,
    };
  }

  return null;
}

/**
 * 3-tier server-side aircraft photo resolver with MongoDB TTL cache:
 * 1) Planespotters.net by ICAO24 hex
 * 2) Planespotters.net by tail registration
 * 3) Representative catalog aircraft model photo by ICAO type code
 */
export async function resolveAircraftPhoto(
  query: AircraftPhotoQuery
): Promise<AircraftPhotoResponse> {
  const { hex, reg, type } = normalizeInput(query);

  if (!hex && !reg && !type) {
    return {
      status: "ok",
      source: "none",
      cached: false,
      photo: null,
      modelFallback: null,
    };
  }

  // E2E deterministic fixture support
  if (process.env.TAILCHECK_E2E_FIXTURES === "true") {
    if (hex === "4010EE" || reg === "G-EZBZ") {
      return {
        status: "ok",
        source: "planespotters",
        cached: true,
        photo: {
          thumbnailUrl: "https://t.planespotters.net/photo/12345/thumb.jpg",
          largeUrl: "https://t.planespotters.net/photo/12345/large.jpg",
          link: "https://www.planespotters.net/photo/12345",
          photographer: "John Doe",
        },
        modelFallback: null,
      };
    }
    if (type) {
      const fallback = await resolveModelFallbackPhoto(type);
      if (fallback) {
        return {
          status: "ok",
          source: "model_fallback",
          cached: false,
          photo: null,
          modelFallback: fallback,
        };
      }
    }
    return {
      status: "ok",
      source: "none",
      cached: false,
      photo: null,
      modelFallback: null,
    };
  }

  const cacheKey = buildCacheKey(hex, reg, type);
  const canUseDb = Boolean(process.env.MONGODB_URI && Date.now() > dbUnavailableUntil);

  if (canUseDb) {
    try {
      await Promise.race([
        connectToDatabase(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("DB timeout")), 1000)
        ),
      ]);
      const cached = await AircraftPhotoCache.findOne({
        cacheKey,
        expiresAt: { $gt: new Date() },
      }).lean();

      if (cached) {
        return {
          status: "ok",
          source: cached.source,
          cached: true,
          photo: cached.photo
            ? {
                thumbnailUrl: cached.photo.thumbnailUrl,
                largeUrl: cached.photo.largeUrl,
                link: cached.photo.link,
                photographer: cached.photo.photographer,
              }
            : null,
          modelFallback: cached.modelFallback
            ? {
                name: cached.modelFallback.name,
                icaoTypeCode: cached.modelFallback.icaoTypeCode,
                imageUrl: cached.modelFallback.imageUrl,
              }
            : null,
        };
      }
    } catch {
      dbUnavailableUntil = Date.now() + 60_000;
    }
  }

  // Tier 1 & Tier 2: Planespotters by hex -> fallback to registration
  const photo = await fetchPlanespottersPhoto(hex, reg);
  if (photo) {
    if (process.env.MONGODB_URI && Date.now() > dbUnavailableUntil) {
      try {
        await AircraftPhotoCache.updateOne(
          { cacheKey },
          {
            $set: {
              cacheKey,
              source: "planespotters",
              photo,
              expiresAt: new Date(Date.now() + PLANESPOTTERS_TTL_MS),
            },
          },
          { upsert: true }
        );
      } catch {
        // Non-fatal cache write failure
      }
    }
    return {
      status: "ok",
      source: "planespotters",
      cached: false,
      photo,
      modelFallback: null,
    };
  }

  // Tier 3: Representative catalog model photo by ICAO type code
  if (type) {
    const modelFallback = await resolveModelFallbackPhoto(type);
    if (modelFallback) {
      if (process.env.MONGODB_URI && Date.now() > dbUnavailableUntil) {
        try {
          await AircraftPhotoCache.updateOne(
            { cacheKey },
            {
              $set: {
                cacheKey,
                source: "model_fallback",
                modelFallback,
                expiresAt: new Date(Date.now() + MODEL_FALLBACK_TTL_MS),
              },
            },
            { upsert: true }
          );
        } catch {
          // Non-fatal cache write failure
        }
      }
      return {
        status: "ok",
        source: "model_fallback",
        cached: false,
        photo: null,
        modelFallback,
      };
    }
  }

  // All tiers missed: negative cache briefly
  if (process.env.MONGODB_URI && Date.now() > dbUnavailableUntil) {
    try {
      await AircraftPhotoCache.updateOne(
        { cacheKey },
        {
          $set: {
            cacheKey,
            source: "none",
            expiresAt: new Date(Date.now() + MISS_TTL_MS),
          },
        },
        { upsert: true }
      );
    } catch {
      // Non-fatal cache write failure
    }
  }

  return {
    status: "ok",
    source: "none",
    cached: false,
    photo: null,
    modelFallback: null,
  };
}

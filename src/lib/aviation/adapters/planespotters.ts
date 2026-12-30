import { z } from "zod";
import { env } from "@/lib/env";
import type { IAircraftPhoto } from "@/lib/db/models/AircraftCache";

const UPSTREAM_TIMEOUT_MS = env.UPSTREAM_TIMEOUT_MS;
const HEX_PATTERN = /^[0-9A-F]{6}$/;
const SAFE_QUERY_PATTERN = /^[A-Z0-9-]{2,12}$/;
const PLANESPOTTERS_USER_AGENT = "Tailcheck.io/0.1 (+https://github.com/siddw09)";

const httpsUrlSchema = z
  .string()
  .refine((url) => url.startsWith("https://"), {
    error: "Photo URL must use HTTPS",
  });

const PlanespottersThumbnailSchema = z
  .object({
    src: httpsUrlSchema,
    size: z
      .object({
        width: z.number().nullish(),
        height: z.number().nullish(),
      })
      .nullish(),
  })
  .nullish();

const PlanespottersPhotoSchema = z.object({
  id: z.union([z.string(), z.number()]).nullish(),
  thumbnail: PlanespottersThumbnailSchema,
  thumbnail_large: PlanespottersThumbnailSchema,
  link: httpsUrlSchema,
  photographer: z.string().min(1, { error: "Photographer is required" }),
});

const PlanespottersResponseSchema = z.object({
  photos: z.array(PlanespottersPhotoSchema),
});

async function fetchFromPlanespottersUrl(
  url: string
): Promise<IAircraftPhoto | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        "User-Agent": PLANESPOTTERS_USER_AGENT,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const json: unknown = await response.json();
    const parsed = PlanespottersResponseSchema.safeParse(json);
    if (!parsed.success || parsed.data.photos.length === 0) {
      return null;
    }

    const first = parsed.data.photos[0];
    const largeUrl = first.thumbnail_large?.src ?? first.thumbnail?.src;
    const thumbnailUrl = first.thumbnail?.src ?? first.thumbnail_large?.src;

    if (!largeUrl || !thumbnailUrl) {
      return null;
    }

    return {
      thumbnailUrl,
      largeUrl,
      link: first.link,
      photographer: first.photographer.trim(),
    };
  } catch {
    return null;
  }
}

/**
 * Fetches an attributed aircraft photo from Planespotters.net.
 * Tries ICAO24 hex first, then falls back to tail registration.
 * Degrades gracefully to `null` if Planespotters fails or has no photos.
 */
export async function fetchPlanespottersPhoto(
  icaoHex?: string | null,
  registration?: string | null
): Promise<IAircraftPhoto | null> {
  if (icaoHex) {
    const normalizedHex = icaoHex.trim().toUpperCase();
    if (HEX_PATTERN.test(normalizedHex)) {
      const hexPhoto = await fetchFromPlanespottersUrl(
        `https://api.planespotters.net/pub/photos/hex/${encodeURIComponent(normalizedHex)}`
      );
      if (hexPhoto) {
        return hexPhoto;
      }
    }
  }

  if (registration) {
    const normalizedReg = registration.trim().toUpperCase();
    if (SAFE_QUERY_PATTERN.test(normalizedReg)) {
      const regPhoto = await fetchFromPlanespottersUrl(
        `https://api.planespotters.net/pub/photos/reg/${encodeURIComponent(normalizedReg)}`
      );
      if (regPhoto) {
        return regPhoto;
      }
    }
  }

  return null;
}

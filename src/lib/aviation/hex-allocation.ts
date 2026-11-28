import { connectToDatabase } from "@/lib/db/mongoose";
import { IcaoAllocationPrefix } from "@/lib/db/models/IcaoAllocationPrefix";

export interface HexAllocationMatch {
  country: string;
  countryCode: string;
  isMilitary: boolean;
  notes?: string;
  startHex: string;
  endHex: string;
}

const HEX_PATTERN = /^[0-9A-F]{6}$/;

/**
 * Resolves a 6-character ICAO24 hex code against seeded `icao_allocation_prefixes`.
 * Prioritizes military blocks first, then narrower address ranges.
 */
export async function resolveHexAllocation(
  icaoHex: string
): Promise<HexAllocationMatch | null> {
  const normalizedHex = icaoHex.trim().toUpperCase();
  if (!HEX_PATTERN.test(normalizedHex)) {
    return null;
  }

  const hexInt = parseInt(normalizedHex, 16);

  await connectToDatabase();

  const matches = await IcaoAllocationPrefix.find({
    startInt: { $lte: hexInt },
    endInt: { $gte: hexInt },
  }).lean();

  if (!matches || matches.length === 0) {
    return null;
  }

  // Prioritize military allocations first, then narrower range width
  const sorted = [...matches].sort((a, b) => {
    if (a.isMilitary !== b.isMilitary) {
      return a.isMilitary ? -1 : 1;
    }
    const widthA = a.endInt - a.startInt;
    const widthB = b.endInt - b.startInt;
    return widthA - widthB;
  });

  const best = sorted[0];
  return {
    country: best.country,
    countryCode: best.countryCode,
    isMilitary: best.isMilitary,
    notes: best.notes,
    startHex: best.startHex,
    endHex: best.endHex,
  };
}

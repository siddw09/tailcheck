import { connectToDatabase } from "./mongoose";
import { IcaoAllocationPrefix } from "./models/IcaoAllocationPrefix";

export interface PrefixSeedItem {
  startHex: string;
  endHex: string;
  country: string;
  countryCode: string;
  isMilitary: boolean;
  notes?: string;
}

export const PREFIX_DEFINITIONS: PrefixSeedItem[] = [
  // Military Specific Blocks
  {
    startHex: "ADF7C8",
    endHex: "AFFFFF",
    country: "United States",
    countryCode: "US",
    isMilitary: true,
    notes: "USAF / US Military",
  },
  {
    startHex: "43C000",
    endHex: "43CFFF",
    country: "United Kingdom",
    countryCode: "GB",
    isMilitary: true,
    notes: "RAF / UK Military",
  },
  {
    startHex: "3E8000",
    endHex: "3EBFFF",
    country: "Germany",
    countryCode: "DE",
    isMilitary: true,
    notes: "German Armed Forces / German Military",
  },
  {
    startHex: "7CF800",
    endHex: "7CFFFF",
    country: "Australia",
    countryCode: "AU",
    isMilitary: true,
    notes: "Australian Defence Force / Australian Military",
  },
  {
    startHex: "3B0000",
    endHex: "3BFFFF",
    country: "France",
    countryCode: "FR",
    isMilitary: true,
    notes: "French Air and Space Force / French Military",
  },
  {
    startHex: "CFC000",
    endHex: "CFFFFF",
    country: "Canada",
    countryCode: "CA",
    isMilitary: true,
    notes: "RCAF / Canadian Armed Forces",
  },

  // Major Civil Country Blocks
  {
    startHex: "A00000",
    endHex: "ADF7C7",
    country: "United States",
    countryCode: "US",
    isMilitary: false,
    notes: "United States (Civil)",
  },
  {
    startHex: "400000",
    endHex: "43BFFF",
    country: "United Kingdom",
    countryCode: "GB",
    isMilitary: false,
    notes: "United Kingdom (Civil)",
  },
  {
    startHex: "800000",
    endHex: "803FFF",
    country: "India",
    countryCode: "IN",
    isMilitary: false,
    notes: "India",
  },
  {
    startHex: "3C0000",
    endHex: "3DFFFF",
    country: "Germany",
    countryCode: "DE",
    isMilitary: false,
    notes: "Germany (Civil)",
  },
  {
    startHex: "380000",
    endHex: "39FFFF",
    country: "France",
    countryCode: "FR",
    isMilitary: false,
    notes: "France (Civil)",
  },
  {
    startHex: "C00000",
    endHex: "CFBFFF",
    country: "Canada",
    countryCode: "CA",
    isMilitary: false,
    notes: "Canada (Civil)",
  },
  {
    startHex: "840000",
    endHex: "87FFFF",
    country: "Japan",
    countryCode: "JP",
    isMilitary: false,
    notes: "Japan",
  },
  {
    startHex: "7C0000",
    endHex: "7CF7FF",
    country: "Australia",
    countryCode: "AU",
    isMilitary: false,
    notes: "Australia (Civil)",
  },
  {
    startHex: "896000",
    endHex: "896FFF",
    country: "United Arab Emirates",
    countryCode: "AE",
    isMilitary: false,
    notes: "United Arab Emirates",
  },
  {
    startHex: "76A000",
    endHex: "76A3FF",
    country: "Singapore",
    countryCode: "SG",
    isMilitary: false,
    notes: "Singapore",
  },
  {
    startHex: "780000",
    endHex: "7BFFFF",
    country: "China",
    countryCode: "CN",
    isMilitary: false,
    notes: "China",
  },
  {
    startHex: "E40000",
    endHex: "E43FFF",
    country: "Brazil",
    countryCode: "BR",
    isMilitary: false,
    notes: "Brazil",
  },
  {
    startHex: "300000",
    endHex: "33FFFF",
    country: "Italy",
    countryCode: "IT",
    isMilitary: false,
    notes: "Italy",
  },
  {
    startHex: "340000",
    endHex: "37FFFF",
    country: "Spain",
    countryCode: "ES",
    isMilitary: false,
    notes: "Spain",
  },
  {
    startHex: "480000",
    endHex: "487FFF",
    country: "Netherlands",
    countryCode: "NL",
    isMilitary: false,
    notes: "Netherlands",
  },
  {
    startHex: "4B0000",
    endHex: "4B7FFF",
    country: "Switzerland",
    countryCode: "CH",
    isMilitary: false,
    notes: "Switzerland",
  },
  {
    startHex: "4CA000",
    endHex: "4CAFFF",
    country: "Ireland",
    countryCode: "IE",
    isMilitary: false,
    notes: "Ireland",
  },
  {
    startHex: "C80000",
    endHex: "C87FFF",
    country: "New Zealand",
    countryCode: "NZ",
    isMilitary: false,
    notes: "New Zealand",
  },
  {
    startHex: "008000",
    endHex: "00FFFF",
    country: "South Africa",
    countryCode: "ZA",
    isMilitary: false,
    notes: "South Africa",
  },
];

export const PREFIX_DATA = PREFIX_DEFINITIONS.map((def) => ({
  startInt: parseInt(def.startHex, 16),
  endInt: parseInt(def.endHex, 16),
  startHex: def.startHex.toUpperCase(),
  endHex: def.endHex.toUpperCase(),
  country: def.country,
  countryCode: def.countryCode.toUpperCase(),
  isMilitary: def.isMilitary,
  notes: def.notes,
}));

export async function seedPrefixes(): Promise<{ upsertedCount: number; modifiedCount: number }> {
  await connectToDatabase();

  // Remove outdated narrower India range if present from earlier seed
  await IcaoAllocationPrefix.deleteOne({
    startHex: "800000",
    endHex: "801FFF",
  });

  const operations = PREFIX_DATA.map((prefix) => ({
    updateOne: {
      filter: { startInt: prefix.startInt, endInt: prefix.endInt },
      update: { $set: prefix },
      upsert: true,
    },
  }));

  const result = await IcaoAllocationPrefix.bulkWrite(operations);
  return {
    upsertedCount: result.upsertedCount,
    modifiedCount: result.modifiedCount,
  };
}

if (process.argv[1] && process.argv[1].endsWith("seed-prefixes.ts")) {
  seedPrefixes()
    .then((res) => {
      console.log(`Successfully seeded ICAO prefixes: upserted=${res.upsertedCount}, modified=${res.modifiedCount}`);
      process.exit(0);
    })
    .catch((err) => {
      console.error("Failed to seed ICAO prefixes:", err);
      process.exit(1);
    });
}

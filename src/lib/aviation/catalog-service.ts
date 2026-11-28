import { connectToDatabase } from "@/lib/db/mongoose";
import {
  AircraftModel,
  type AircraftBodyType,
  type AircraftCategory,
  type IAircraftModel,
  type IAircraftSpecs,
} from "@/lib/db/models/AircraftModel";
import { SEED_AIRCRAFT_MODELS } from "@/lib/db/seed-aircraft-catalog";

export type CatalogAircraftDto = Omit<
  IAircraftModel,
  "createdAt" | "updatedAt"
>;

export interface CatalogSearchParams {
  q?: string;
  category?: AircraftCategory;
  bodyType?: AircraftBodyType;
  airline?: string;
  airForce?: string;
  page?: number;
}

export interface CatalogSearchResponse {
  status: "ok";
  total: number;
  page: number;
  pageSize: number;
  items: CatalogAircraftDto[];
  facets: {
    airlines: string[];
    airForces: string[];
  };
}

export interface CompareMetricRow {
  key: keyof Omit<IAircraftSpecs, "engines" | "firstFlightYear">;
  label: string;
  unit: string;
  valueA: number;
  valueB: number;
  pctA: number;
  pctB: number;
  deltaPct: number | null;
}

export interface CatalogCompareResponse {
  status: "ok";
  aircraftA: CatalogAircraftDto;
  aircraftB: CatalogAircraftDto;
  isCrossBodyType: boolean;
  metrics: CompareMetricRow[];
}

const PAGE_SIZE = 24;
let dbUnavailableUntil = 0;

function toDto(doc: IAircraftModel): CatalogAircraftDto {
  return {
    slug: doc.slug,
    name: doc.name,
    manufacturer: doc.manufacturer,
    icaoTypeCode: doc.icaoTypeCode,
    category: doc.category,
    bodyType: doc.bodyType,
    airlines: [...doc.airlines],
    airForces: [...doc.airForces],
    specs: { ...doc.specs },
    ...(doc.imageUrl ? { imageUrl: doc.imageUrl } : {}),
  };
}

async function loadAllCatalogModels(): Promise<CatalogAircraftDto[]> {
  if (process.env.MONGODB_URI && Date.now() > dbUnavailableUntil) {
    try {
      await Promise.race([
        connectToDatabase(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Catalog DB timeout")), 800)
        ),
      ]);
      const docs = await AircraftModel.find({})
        .sort({ category: 1, name: 1 })
        .lean<IAircraftModel[]>();
      if (docs.length > 0) {
        return docs.map(toDto);
      }
    } catch {
      dbUnavailableUntil = Date.now() + 60_000;
    }
  }
  return SEED_AIRCRAFT_MODELS.map(toDto).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

export function filterCatalogModels(
  models: CatalogAircraftDto[],
  params: CatalogSearchParams
): CatalogSearchResponse {
  const q = params.q?.trim().toLowerCase() ?? "";
  const airlineFilter = params.airline?.trim().toLowerCase() ?? "";
  const airForceFilter = params.airForce?.trim().toLowerCase() ?? "";
  const page = Math.max(1, params.page ?? 1);

  const airlinesSet = new Set<string>();
  const airForcesSet = new Set<string>();
  for (const item of models) {
    for (const a of item.airlines) airlinesSet.add(a);
    for (const af of item.airForces) airForcesSet.add(af);
  }

  const filtered = models.filter((item) => {
    if (params.category && item.category !== params.category) return false;
    if (params.bodyType && item.bodyType !== params.bodyType) return false;

    if (
      airlineFilter &&
      !item.airlines.some((a) => a.toLowerCase() === airlineFilter)
    ) {
      return false;
    }

    if (
      airForceFilter &&
      !item.airForces.some((af) => af.toLowerCase() === airForceFilter)
    ) {
      return false;
    }

    if (q) {
      const hay = `${item.name} ${item.manufacturer} ${item.icaoTypeCode} ${item.slug}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const start = (page - 1) * PAGE_SIZE;
  const items = filtered.slice(start, start + PAGE_SIZE);

  return {
    status: "ok",
    total: filtered.length,
    page,
    pageSize: PAGE_SIZE,
    items,
    facets: {
      airlines: Array.from(airlinesSet).sort((a, b) => a.localeCompare(b)),
      airForces: Array.from(airForcesSet).sort((a, b) => a.localeCompare(b)),
    },
  };
}

export async function searchCatalog(
  params: CatalogSearchParams
): Promise<CatalogSearchResponse> {
  const all = await loadAllCatalogModels();
  return filterCatalogModels(all, params);
}

const METRIC_DEFINITIONS: Array<{
  key: CompareMetricRow["key"];
  label: string;
  unit: string;
}> = [
  { key: "rangeNm", label: "Range", unit: "NM" },
  { key: "cruiseSpeedKts", label: "Cruise Speed", unit: "KTS" },
  { key: "maxSpeedKts", label: "Max Speed", unit: "KTS" },
  { key: "mtowKg", label: "MTOW", unit: "KG" },
  { key: "wingspanOrRotorM", label: "Wingspan / Rotor", unit: "M" },
  { key: "lengthM", label: "Length", unit: "M" },
  { key: "serviceCeilingFt", label: "Service Ceiling", unit: "FT" },
  { key: "capacityOrCrew", label: "Capacity / Crew", unit: "PAX" },
];

export function buildComparisonPayload(
  aircraftA: CatalogAircraftDto,
  aircraftB: CatalogAircraftDto
): CatalogCompareResponse {
  const metrics: CompareMetricRow[] = METRIC_DEFINITIONS.map((def) => {
    const valueA = aircraftA.specs[def.key];
    const valueB = aircraftB.specs[def.key];
    const maxVal = Math.max(valueA, valueB, 1);
    const pctA = Math.round((valueA / maxVal) * 1000) / 10;
    const pctB = Math.round((valueB / maxVal) * 1000) / 10;
    const deltaPct =
      valueA > 0
        ? Math.round(((valueB - valueA) / valueA) * 1000) / 10
        : null;

    return {
      key: def.key,
      label: def.label,
      unit: def.unit,
      valueA,
      valueB,
      pctA,
      pctB,
      deltaPct,
    };
  });

  return {
    status: "ok",
    aircraftA,
    aircraftB,
    isCrossBodyType: aircraftA.bodyType !== aircraftB.bodyType,
    metrics,
  };
}

export async function compareCatalogModels(
  slugA: string,
  slugB: string
): Promise<CatalogCompareResponse | null> {
  const all = await loadAllCatalogModels();
  const normA = slugA.trim().toLowerCase();
  const normB = slugB.trim().toLowerCase();
  const aircraftA = all.find((item) => item.slug === normA);
  const aircraftB = all.find((item) => item.slug === normB);
  if (!aircraftA || !aircraftB) {
    return null;
  }
  return buildComparisonPayload(aircraftA, aircraftB);
}

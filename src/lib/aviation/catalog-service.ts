import { connectToDatabase } from "@/lib/db/mongoose";
import {
  AircraftModel,
  type AircraftCategory,
  type AircraftStatus,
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
  categoryGroup?: "commercial";
  status?: AircraftStatus;
  bodyType?: string;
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

export interface CompareAttributeRow {
  label: string;
  valueA: string;
  valueB: string;
}

export interface CatalogCompareResponse {
  status: "ok";
  aircraftA: CatalogAircraftDto;
  aircraftB: CatalogAircraftDto;
  isCrossBodyType: boolean;
  attributes: CompareAttributeRow[];
  metrics: CompareMetricRow[];
}

const PAGE_SIZE = 36;
let dbUnavailableUntil = 0;

function toDto(doc: IAircraftModel): CatalogAircraftDto {
  return {
    slug: doc.slug,
    name: doc.name,
    ...(doc.family ? { family: doc.family } : {}),
    manufacturer: doc.manufacturer,
    icaoTypeCode: doc.icaoTypeCode,
    category: doc.category,
    bodyType: doc.bodyType,
    status: doc.status ?? "active",
    ...(doc.role ? { role: doc.role } : {}),
    ...(doc.generation ? { generation: doc.generation } : {}),
    ...(doc.seatRange ? { seatRange: doc.seatRange } : {}),
    ...(doc.engines ? { engines: doc.engines } : {}),
    ...(doc.notes ? { notes: doc.notes } : {}),
    airlines: [...(doc.airlines ?? [])],
    airForces: [...(doc.airForces ?? [])],
    specs: { ...(doc.specs ?? {}) },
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
    if (params.status && item.status !== params.status) return false;

    if (params.categoryGroup === "commercial") {
      if (
        item.category !== "commercial_narrow" &&
        item.category !== "commercial_wide" &&
        item.category !== "commercial_regional"
      ) {
        return false;
      }
    }

    if (params.category && item.category !== params.category) return false;
    if (
      params.bodyType &&
      item.bodyType.toLowerCase() !== params.bodyType.toLowerCase()
    ) {
      return false;
    }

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
      const hay = `${item.name} ${item.family ?? ""} ${item.manufacturer} ${item.icaoTypeCode} ${item.slug} ${item.role ?? ""}`.toLowerCase();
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
  const attributes: CompareAttributeRow[] = [
    { label: "Body Type", valueA: aircraftA.bodyType, valueB: aircraftB.bodyType },
    {
      label: "Generation / Role",
      valueA:
        [aircraftA.generation, aircraftA.role].filter(Boolean).join(" · ") || "—",
      valueB:
        [aircraftB.generation, aircraftB.role].filter(Boolean).join(" · ") || "—",
    },
    {
      label: "Engines",
      valueA: aircraftA.engines ?? aircraftA.specs.engines ?? "—",
      valueB: aircraftB.engines ?? aircraftB.specs.engines ?? "—",
    },
    {
      label: "Seats / Capacity",
      valueA:
        aircraftA.seatRange ??
        (aircraftA.specs.capacityOrCrew
          ? String(aircraftA.specs.capacityOrCrew)
          : "—"),
      valueB:
        aircraftB.seatRange ??
        (aircraftB.specs.capacityOrCrew
          ? String(aircraftB.specs.capacityOrCrew)
          : "—"),
    },
    {
      label: "Operators",
      valueA:
        [...aircraftA.airlines, ...aircraftA.airForces].slice(0, 4).join(", ") ||
        "—",
      valueB:
        [...aircraftB.airlines, ...aircraftB.airForces].slice(0, 4).join(", ") ||
        "—",
    },
    {
      label: "Status",
      valueA: aircraftA.status.replace(/_/g, " ").toUpperCase(),
      valueB: aircraftB.status.replace(/_/g, " ").toUpperCase(),
    },
  ];

  const metrics: CompareMetricRow[] = [];
  for (const def of METRIC_DEFINITIONS) {
    const rawA = aircraftA.specs[def.key];
    const rawB = aircraftB.specs[def.key];
    if (typeof rawA !== "number" || typeof rawB !== "number") continue;

    const maxVal = Math.max(rawA, rawB, 1);
    const pctA = Math.round((rawA / maxVal) * 1000) / 10;
    const pctB = Math.round((rawB / maxVal) * 1000) / 10;
    const deltaPct =
      rawA > 0 ? Math.round(((rawB - rawA) / rawA) * 1000) / 10 : null;

    metrics.push({
      key: def.key,
      label: def.label,
      unit: def.unit,
      valueA: rawA,
      valueB: rawB,
      pctA,
      pctB,
      deltaPct,
    });
  }

  return {
    status: "ok",
    aircraftA,
    aircraftB,
    isCrossBodyType: aircraftA.category !== aircraftB.category,
    attributes,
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

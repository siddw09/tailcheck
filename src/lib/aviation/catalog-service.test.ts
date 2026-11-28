import { describe, expect, it } from "vitest";
import { SEED_AIRCRAFT_MODELS } from "@/lib/db/seed-aircraft-catalog";
import {
  filterCatalogModels,
  buildComparisonPayload,
  type CatalogAircraftDto,
} from "./catalog-service";

const ALL_MODELS: CatalogAircraftDto[] = SEED_AIRCRAFT_MODELS.map((m) => ({
  ...m,
}));

describe("catalog-service", () => {
  it("filters by airline and category", () => {
    const res = filterCatalogModels(ALL_MODELS, {
      category: "commercial",
      airline: "Air India",
    });

    expect(res.total).toBeGreaterThanOrEqual(3);
    expect(res.items.every((m) => m.category === "commercial")).toBe(true);
    expect(res.items.every((m) => m.airlines.includes("Air India"))).toBe(true);
    expect(res.facets.airlines).toContain("Air India");
    expect(res.facets.airForces).toContain("IAF");
  });

  it("filters by country air force and name search", () => {
    const res = filterCatalogModels(ALL_MODELS, {
      airForce: "IAF",
      q: "rafale",
    });

    expect(res.total).toBe(1);
    expect(res.items[0]?.slug).toBe("dassault-rafale");
  });

  it("computes same-body comparison for fighter jets", () => {
    const rafale = ALL_MODELS.find((m) => m.slug === "dassault-rafale")!;
    const f35a = ALL_MODELS.find((m) => m.slug === "lockheed-martin-f-35a")!;

    const cmp = buildComparisonPayload(rafale, f35a);
    expect(cmp.isCrossBodyType).toBe(false);
    expect(cmp.aircraftA.bodyType).toBe("supersonic_fighter");
    expect(cmp.aircraftB.bodyType).toBe("supersonic_fighter");

    const rangeRow = cmp.metrics.find((m) => m.key === "rangeNm");
    expect(rangeRow).toBeDefined();
    expect(rangeRow?.pctA).toBe(100);
    expect(rangeRow?.deltaPct).toBeLessThan(0);
  });

  it("computes cross-body comparison for narrow-body vs wide-body", () => {
    const a321neo = ALL_MODELS.find((m) => m.slug === "airbus-a321neo")!;
    const a350 = ALL_MODELS.find((m) => m.slug === "airbus-a350-900")!;

    const cmp = buildComparisonPayload(a321neo, a350);
    expect(cmp.isCrossBodyType).toBe(true);

    const rangeRow = cmp.metrics.find((m) => m.key === "rangeNm");
    expect(rangeRow?.valueA).toBe(4000);
    expect(rangeRow?.valueB).toBe(8300);
    expect(rangeRow?.pctB).toBe(100);
    expect(rangeRow?.deltaPct).toBe(107.5);
  });
});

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
  it("loads all 195 CSV + supplemental aircraft models across expanded categories", () => {
    expect(ALL_MODELS.length).toBeGreaterThanOrEqual(190);
    expect(ALL_MODELS.some((m) => m.category === "commercial_narrow")).toBe(true);
    expect(ALL_MODELS.some((m) => m.category === "commercial_wide")).toBe(true);
    expect(ALL_MODELS.some((m) => m.category === "commercial_regional")).toBe(true);
    expect(ALL_MODELS.some((m) => m.category === "cargo")).toBe(true);
    expect(ALL_MODELS.some((m) => m.category === "fighter")).toBe(true);
    expect(ALL_MODELS.some((m) => m.category === "private_jet")).toBe(true);
    expect(ALL_MODELS.some((m) => m.category === "training")).toBe(true);
    expect(ALL_MODELS.some((m) => m.category === "helicopter")).toBe(true);
    expect(ALL_MODELS.some((m) => m.status === "developmental")).toBe(true);
  });

  it("filters by airline and commercial category group", () => {
    const res = filterCatalogModels(ALL_MODELS, {
      categoryGroup: "commercial",
      airline: "Air India",
    });

    expect(res.total).toBeGreaterThanOrEqual(1);
    expect(
      res.items.every((m) =>
        ["commercial_narrow", "commercial_wide", "commercial_regional"].includes(
          m.category
        )
      )
    ).toBe(true);
    expect(res.items.every((m) => m.airlines.includes("Air India"))).toBe(true);
  });

  it("filters by fighter name search", () => {
    const res = filterCatalogModels(ALL_MODELS, {
      category: "fighter",
      q: "rafale",
    });

    expect(res.total).toBe(1);
    expect(res.items[0]?.slug).toBe("dassault-rafale");
  });

  it("computes same-body comparison for fighter jets", () => {
    const rafale = ALL_MODELS.find((m) => m.slug === "dassault-rafale")!;
    const f35 = ALL_MODELS.find(
      (m) => m.slug === "lockheed-martin-f-35-lightning-ii"
    )!;

    const cmp = buildComparisonPayload(rafale, f35);
    expect(cmp.isCrossBodyType).toBe(false);
    expect(cmp.attributes.length).toBeGreaterThanOrEqual(5);

    const rangeRow = cmp.metrics.find((m) => m.key === "rangeNm");
    expect(rangeRow).toBeDefined();
    expect(rangeRow?.pctA).toBe(100);
    expect(rangeRow?.deltaPct).toBeLessThan(0);
  });

  it("computes cross-body comparison for narrow-body vs wide-body", () => {
    const a321neo = ALL_MODELS.find((m) => m.slug === "a321neo")!;
    const a350 = ALL_MODELS.find((m) => m.slug === "a350-900")!;

    const cmp = buildComparisonPayload(a321neo, a350);
    expect(cmp.isCrossBodyType).toBe(true);

    const rangeRow = cmp.metrics.find((m) => m.key === "rangeNm");
    expect(rangeRow?.valueA).toBe(4000);
    expect(rangeRow?.valueB).toBe(8300);
    expect(rangeRow?.pctB).toBe(100);
    expect(rangeRow?.deltaPct).toBe(107.5);
  });
});

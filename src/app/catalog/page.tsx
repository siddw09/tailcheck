"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  ArrowLeftRight,
  Check,
  Plus,
  ChevronDown,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import type {
  CatalogAircraftDto,
  CatalogSearchResponse,
} from "@/lib/aviation/catalog-service";
import type { AircraftCategory } from "@/lib/db/models/AircraftModel";

const CATEGORY_TABS: Array<{ id: "all" | AircraftCategory; label: string }> = [
  { id: "all", label: "All" },
  { id: "commercial", label: "Commercial" },
  { id: "fighter", label: "Fighter Jets" },
  { id: "military_support", label: "Military" },
  { id: "helicopter", label: "Helicopters" },
];

const QUICK_PRESETS = [
  {
    label: "A321neo vs A350-900 (Cross-Body)",
    a: "airbus-a321neo",
    b: "airbus-a350-900",
  },
  {
    label: "Rafale vs F-35A (Fighters)",
    a: "dassault-rafale",
    b: "lockheed-martin-f-35a",
  },
  {
    label: "Apache vs Chinook (Helicopters)",
    a: "boeing-ah-64e",
    b: "boeing-ch-47",
  },
];

function formatBodyType(bodyType: string): string {
  return bodyType.replace(/_/g, " ").toUpperCase();
}

export default function CatalogPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | AircraftCategory>("all");
  const [airline, setAirline] = useState("");
  const [airForce, setAirForce] = useState("");
  const [data, setData] = useState<CatalogSearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedForCompare, setSelectedForCompare] = useState<
    CatalogAircraftDto[]
  >([]);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (query.trim()) sp.set("q", query.trim());
      if (category !== "all") sp.set("category", category);
      if (airline) sp.set("airline", airline);
      if (airForce) sp.set("airForce", airForce);

      const res = await fetch(`/api/v1/catalog/aircraft?${sp.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = (await res.json()) as CatalogSearchResponse;
      if (json.status === "ok") {
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [query, category, airline, airForce]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchCatalog();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchCatalog]);

  const toggleCompare = (item: CatalogAircraftDto) => {
    setSelectedForCompare((prev) => {
      const exists = prev.some((p) => p.slug === item.slug);
      if (exists) {
        return prev.filter((p) => p.slug !== item.slug);
      }
      if (prev.length >= 2) {
        return [prev[1], item];
      }
      return [...prev, item];
    });
  };

  return (
    <AppShell>
      <main className="max-w-[1440px] mx-auto pb-24">
        {/* Top Filter & Selector Bar */}
        <section className="w-full px-4 sm:px-6 py-4 bg-surface-container-low border-b border-surface-variant space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-on-surface">
                Universal Aircraft Directory
              </h1>
              <p className="text-xs text-on-surface-variant">
                Search commercial airliners, fighter jets, military transports,
                and helicopters — or select any two to compare specs.
              </p>
            </div>
            <Link
              href="/compare?a=airbus-a321neo&b=airbus-a350-900"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-xs font-medium transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Open Compare Matrix</span>
            </Link>
          </div>

          {/* Search + Category Pills + Operator Dropdowns */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    category === tab.id
                      ? "bg-primary-container text-on-primary shadow-sm"
                      : "bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container border border-surface-variant"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search aircraft by name"
                  placeholder="Search aircraft, maker, ICAO..."
                  className="w-full h-9 pl-8 pr-3 rounded-lg bg-surface-container-lowest border border-surface-variant text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="relative">
                <select
                  aria-label="Filter by Airline"
                  value={airline}
                  onChange={(e) => setAirline(e.target.value)}
                  className="appearance-none h-9 pl-3 pr-8 rounded-lg bg-surface-container-lowest border border-surface-variant text-xs text-on-surface cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Airline: All Carriers</option>
                  {(data?.facets.airlines ?? []).map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  aria-label="Filter by Country Air Force"
                  value={airForce}
                  onChange={(e) => setAirForce(e.target.value)}
                  className="appearance-none h-9 pl-3 pr-8 rounded-lg bg-surface-container-lowest border border-surface-variant text-xs text-on-surface cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Air Force: Global</option>
                  {(data?.facets.airForces ?? []).map((af) => (
                    <option key={af} value={af}>
                      {af}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Quick Preset Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              Presets:
            </span>
            {QUICK_PRESETS.map((preset) => (
              <Link
                key={preset.label}
                href={`/compare?a=${preset.a}&b=${preset.b}`}
                className="px-2.5 py-1 rounded bg-surface-container-lowest border border-surface-variant hover:border-primary font-mono text-[11px] text-on-surface-variant hover:text-primary transition-colors"
              >
                {preset.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Directory Grid */}
        <section className="px-4 sm:px-6 py-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-on-surface-variant">
              {loading
                ? "Loading catalog..."
                : `${data?.total ?? 0} AIRCRAFT MODELS MATCHED`}
            </span>
          </div>

          {!loading && (data?.items.length ?? 0) === 0 ? (
            <div className="rounded-xl bg-surface-container-lowest border border-surface-variant p-8 text-center space-y-2">
              <p className="text-sm font-medium text-on-surface">
                No aircraft matched your current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setAirline("");
                  setAirForce("");
                }}
                className="px-3 py-1.5 rounded-lg bg-surface-container border border-surface-variant text-xs font-medium text-primary hover:bg-surface-container-high transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {(data?.items ?? []).map((item) => {
                const isSelected = selectedForCompare.some(
                  (s) => s.slug === item.slug
                );
                return (
                  <article
                    key={item.slug}
                    className={`rounded-xl bg-surface-container-lowest border p-4 flex flex-col justify-between gap-4 transition-colors ${
                      isSelected
                        ? "border-primary ring-1 ring-primary"
                        : "border-surface-variant"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                            {item.manufacturer}
                          </span>
                          <h2 className="text-base font-semibold text-on-surface">
                            {item.name}
                          </h2>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-surface-container border border-surface-variant font-mono text-[11px] font-semibold text-primary">
                          {item.icaoTypeCode}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-surface-container-low border border-surface-variant font-mono text-[10px] uppercase text-on-surface-variant">
                          {formatBodyType(item.bodyType)}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-surface-container-low border border-surface-variant font-mono text-[10px] text-on-surface-variant">
                          First Flight {item.specs.firstFlightYear}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-surface-container-low border border-surface-variant text-center">
                        <div>
                          <div className="font-mono text-[9px] uppercase text-on-surface-variant">
                            Range
                          </div>
                          <div className="font-mono text-xs font-semibold text-on-surface tabular-nums">
                            {item.specs.rangeNm.toLocaleString()} NM
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[9px] uppercase text-on-surface-variant">
                            Cruise
                          </div>
                          <div className="font-mono text-xs font-semibold text-on-surface tabular-nums">
                            {item.specs.cruiseSpeedKts} KTS
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[9px] uppercase text-on-surface-variant">
                            Capacity
                          </div>
                          <div className="font-mono text-xs font-semibold text-on-surface tabular-nums">
                            {item.specs.capacityOrCrew}
                          </div>
                        </div>
                      </div>

                      {(item.airlines.length > 0 || item.airForces.length > 0) && (
                        <div className="flex flex-wrap gap-1">
                          {[...item.airlines, ...item.airForces]
                            .slice(0, 4)
                            .map((op) => (
                              <span
                                key={op}
                                className="px-1.5 py-0.5 rounded bg-surface-container-low text-[10px] text-on-surface-variant"
                              >
                                {op}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-surface-variant">
                      <Link
                        href={`/compare?a=${item.slug}&b=airbus-a350-900`}
                        className="font-mono text-[11px] text-on-surface-variant hover:text-primary transition-colors"
                      >
                        Compare vs A350 →
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleCompare(item)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-mono text-[11px] font-medium transition-colors ${
                          isSelected
                            ? "bg-primary text-on-primary"
                            : "bg-surface-container-low border border-surface-variant text-on-surface hover:border-primary hover:text-primary"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Selected</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" />
                            <span>Compare</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Floating Compare Bar */}
        {selectedForCompare.length > 0 && (
          <div className="fixed bottom-4 left-4 right-4 md:left-64 z-40">
            <div className="max-w-3xl mx-auto rounded-xl bg-surface-container-lowest border border-primary/40 shadow-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                  Compare ({selectedForCompare.length}/2):
                </span>
                {selectedForCompare.map((sel) => (
                  <span
                    key={sel.slug}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container border border-surface-variant font-mono text-xs font-medium text-on-surface"
                  >
                    <span>{sel.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${sel.name}`}
                      onClick={() => toggleCompare(sel)}
                      className="text-on-surface-variant hover:text-error"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedForCompare([])}
                  className="px-2.5 py-1.5 rounded-lg text-xs text-on-surface-variant hover:text-on-surface"
                >
                  Clear
                </button>
                {selectedForCompare.length === 2 ? (
                  <Link
                    href={`/compare?a=${selectedForCompare[0].slug}&b=${selectedForCompare[1].slug}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>Compare Now</span>
                  </Link>
                ) : (
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    Select 1 more aircraft
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </AppShell>
  );
}

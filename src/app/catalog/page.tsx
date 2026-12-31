"use client";

import { useState, useEffect, useCallback, useRef } from "react";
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
import { AircraftThumbnail } from "@/components/catalog/AircraftThumbnail";
import type {
  CatalogAircraftDto,
  CatalogSearchResponse,
} from "@/lib/aviation/catalog-service";
import type { AircraftCategory } from "@/lib/db/models/AircraftModel";

type TopTabId =
  | "all"
  | "fighter"
  | "commercial"
  | "cargo"
  | "private_jet"
  | "training"
  | "helicopter"
  | "upcoming";

const TOP_TABS: Array<{ id: TopTabId; label: string }> = [
  { id: "all", label: "All" },
  { id: "fighter", label: "Fighter Jets" },
  { id: "commercial", label: "Commercial" },
  { id: "cargo", label: "Cargo" },
  { id: "private_jet", label: "Private Jets" },
  { id: "training", label: "Training Planes" },
  { id: "helicopter", label: "Helicopters" },
  { id: "upcoming", label: "Upcoming" },
];

const COMMERCIAL_SUB_TABS: Array<{ id: "all" | AircraftCategory; label: string }> = [
  { id: "all", label: "All Commercial" },
  { id: "commercial_narrow", label: "Narrow-Body" },
  { id: "commercial_wide", label: "Wide-Body" },
  { id: "commercial_regional", label: "Regional" },
];

const QUICK_PRESETS = [
  {
    label: "A321neo vs A350-900 (Cross-Body)",
    a: "a321neo",
    b: "a350-900",
  },
  {
    label: "Rafale vs F-35 (Fighters)",
    a: "dassault-rafale",
    b: "lockheed-martin-f-35-lightning-ii",
  },
  {
    label: "Apache vs Chinook (Helicopters)",
    a: "boeing-ah-64e-apache",
    b: "boeing-ch-47-chinook",
  },
];

export default function CatalogPage() {
  const [query, setQuery] = useState("");
  const [topTab, setTopTab] = useState<TopTabId>("all");
  const [commercialSub, setCommercialSub] = useState<"all" | AircraftCategory>("all");
  const [airline, setAirline] = useState("");
  const [airForce, setAirForce] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<CatalogSearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedForCompare, setSelectedForCompare] = useState<
    CatalogAircraftDto[]
  >([]);
  const requestIdRef = useRef(0);

  const fetchCatalog = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (query.trim()) sp.set("q", query.trim());
      if (topTab === "upcoming") {
        sp.set("status", "developmental");
      } else if (topTab === "commercial") {
        if (commercialSub === "all") {
          sp.set("categoryGroup", "commercial");
        } else {
          sp.set("category", commercialSub);
        }
      } else if (topTab !== "all") {
        sp.set("category", topTab);
      }
      if (airline) sp.set("airline", airline);
      if (airForce) sp.set("airForce", airForce);
      if (page > 1) sp.set("page", String(page));

      const res = await fetch(`/api/v1/catalog/aircraft?${sp.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok || requestIdRef.current !== reqId) return;
      const json = (await res.json()) as CatalogSearchResponse;
      if (requestIdRef.current === reqId && json.status === "ok") {
        setData(json);
      }
    } finally {
      if (requestIdRef.current === reqId) {
        setLoading(false);
      }
    }
  }, [query, topTab, commercialSub, airline, airForce, page]);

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

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <AppShell>
      <main className="max-w-[1440px] mx-auto pb-24 overflow-x-hidden">
        {/* Top Filter & Selector Bar */}
        <section className="w-full px-4 sm:px-6 py-4 bg-surface-container-low border-b border-surface-variant space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-on-surface">
                Universal Aircraft Directory
              </h1>
              <p className="text-xs text-on-surface-variant">
                Commercial airliners, fighters, cargo, private jets, trainers,
                helicopters, and upcoming programs.
              </p>
            </div>
            <Link
              href="/compare?a=a321neo&b=a350-900"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-xs font-medium transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Open Compare Matrix</span>
            </Link>
          </div>

          {/* Primary Category Tabs (single horizontal scroll row on mobile) */}
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 whitespace-nowrap">
            {TOP_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setTopTab(tab.id);
                  setPage(1);
                }}
                className={`shrink-0 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  topTab === tab.id
                    ? "bg-primary-container text-on-primary shadow-sm"
                    : "bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container border border-surface-variant"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Commercial Sub-Tabs */}
          {topTab === "commercial" && (
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 pt-0.5 overflow-x-auto no-scrollbar pb-1 whitespace-nowrap">
              {COMMERCIAL_SUB_TABS.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    setCommercialSub(sub.id);
                    setPage(1);
                  }}
                  className={`shrink-0 px-2.5 py-1 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                    commercialSub === sub.id
                      ? "bg-primary-fixed text-on-primary-fixed font-semibold"
                      : "bg-surface-container-lowest border border-surface-variant text-on-surface-variant hover:text-primary"
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          )}

          {/* Search + Airline & Air Force Dropdowns */}
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2">
            <div className="relative w-full sm:flex-1 sm:min-w-[220px] sm:max-w-sm">
              <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                aria-label="Search aircraft by name"
                placeholder="Search aircraft, maker, ICAO..."
                className="w-full h-10 sm:h-9 pl-8 pr-3 rounded-lg bg-surface-container-lowest border border-surface-variant text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="relative w-full sm:w-auto">
              <select
                aria-label="Filter by Airline"
                value={airline}
                onChange={(e) => {
                  setAirline(e.target.value);
                  setPage(1);
                }}
                className="appearance-none w-full sm:w-auto h-10 sm:h-9 pl-3 pr-8 rounded-lg bg-surface-container-lowest border border-surface-variant text-xs text-on-surface cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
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

            <div className="relative w-full sm:w-auto">
              <select
                aria-label="Filter by Country Air Force"
                value={airForce}
                onChange={(e) => {
                  setAirForce(e.target.value);
                  setPage(1);
                }}
                className="appearance-none w-full sm:w-auto h-10 sm:h-9 pl-3 pr-8 rounded-lg bg-surface-container-lowest border border-surface-variant text-xs text-on-surface cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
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

          {/* Quick Preset Chips */}
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 pt-0.5 overflow-x-auto no-scrollbar pb-1 whitespace-nowrap">
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              Presets:
            </span>
            {QUICK_PRESETS.map((preset) => (
              <Link
                key={preset.label}
                href={`/compare?a=${preset.a}&b=${preset.b}`}
                className="shrink-0 px-2.5 py-1 rounded bg-surface-container-lowest border border-surface-variant hover:border-primary font-mono text-[11px] text-on-surface-variant hover:text-primary transition-colors"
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
            {totalPages > 1 && (
              <span className="font-mono text-xs text-on-surface-variant">
                Page {page} / {totalPages}
              </span>
            )}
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
                  setTopTab("all");
                  setCommercialSub("all");
                  setAirline("");
                  setAirForce("");
                  setPage(1);
                }}
                className="px-3 py-1.5 rounded-lg bg-surface-container border border-surface-variant text-xs font-medium text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(data?.items ?? []).map((item) => {
                const isSelected = selectedForCompare.some(
                  (s) => s.slug === item.slug
                );
                return (
                  <article
                    key={item.slug}
                    className={`rounded-xl bg-surface-container-lowest border p-4 flex flex-col justify-between gap-3 transition-colors ${
                      isSelected
                        ? "border-primary ring-1 ring-primary"
                        : "border-surface-variant"
                    }`}
                  >
                    <div className="space-y-3">
                      <AircraftThumbnail
                        src={item.imageUrl}
                        alt={item.name}
                        category={item.category}
                        className="aspect-[16/10] w-full"
                      />

                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant truncate block">
                            {item.manufacturer}
                          </span>
                          <h2 className="text-base font-semibold text-on-surface truncate">
                            {item.name}
                          </h2>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-surface-container border border-surface-variant font-mono text-[11px] font-semibold text-primary shrink-0">
                          {item.icaoTypeCode}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-surface-container-low border border-surface-variant font-mono text-[10px] uppercase text-on-surface-variant">
                          {item.bodyType}
                        </span>
                        {item.status === "developmental" && (
                          <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono text-[10px] font-semibold uppercase">
                            Upcoming
                          </span>
                        )}
                        {item.seatRange && (
                          <span className="px-2 py-0.5 rounded bg-surface-container-low border border-surface-variant font-mono text-[10px] text-on-surface-variant">
                            {item.seatRange} seats
                          </span>
                        )}
                      </div>

                      {(item.airlines.length > 0 || item.airForces.length > 0) && (
                        <div className="flex flex-wrap gap-1">
                          {[...item.airlines, ...item.airForces]
                            .slice(0, 3)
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
                        href={`/compare?a=${item.slug}&b=a350-900`}
                        className="font-mono text-[11px] text-on-surface-variant hover:text-primary transition-colors"
                      >
                        Compare vs A350 →
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleCompare(item)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-mono text-[11px] font-medium transition-colors cursor-pointer ${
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-surface-variant text-xs font-medium disabled:opacity-50 cursor-pointer"
              >
                Previous
              </button>
              <span className="font-mono text-xs text-on-surface-variant px-2">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-surface-variant text-xs font-medium disabled:opacity-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </section>

        {/* Floating Compare Bar */}
        {selectedForCompare.length > 0 && (
          <div className="fixed bottom-4 left-4 right-4 z-40">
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
                      className="text-on-surface-variant hover:text-error cursor-pointer"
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
                  className="px-2.5 py-1.5 rounded-lg text-xs text-on-surface-variant hover:text-on-surface cursor-pointer"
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

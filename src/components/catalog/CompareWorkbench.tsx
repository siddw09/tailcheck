"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowLeftRight, ChevronDown } from "lucide-react";
import { AircraftThumbnail } from "./AircraftThumbnail";
import type {
  CatalogAircraftDto,
  CatalogCompareResponse,
  CatalogSearchResponse,
} from "@/lib/aviation/catalog-service";

interface CompareWorkbenchProps {
  initialSlugA: string;
  initialSlugB: string;
}

const PRESETS = [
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

export function CompareWorkbench({
  initialSlugA,
  initialSlugB,
}: CompareWorkbenchProps) {
  const [slugA, setSlugA] = useState(initialSlugA);
  const [slugB, setSlugB] = useState(initialSlugB);
  const [catalog, setCatalog] = useState<CatalogAircraftDto[]>([]);
  const [comparison, setComparison] = useState<CatalogCompareResponse | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/v1/catalog/aircraft", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as CatalogSearchResponse;
        if (json.status === "ok") {
          setCatalog(json.items);
        }
      } catch {
        // Ignore transient fetch error
      }
    })();
  }, []);

  const fetchComparison = useCallback(async (a: string, b: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/v1/catalog/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        setComparison(null);
        return;
      }
      const json = (await res.json()) as CatalogCompareResponse;
      if (json.status === "ok") {
        setComparison(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchComparison(slugA, slugB);
    }, 0);
    return () => clearTimeout(timer);
  }, [slugA, slugB, fetchComparison]);

  const a = comparison?.aircraftA;
  const b = comparison?.aircraftB;

  return (
    <main className="max-w-[1440px] mx-auto pb-12 overflow-x-hidden">
      {/* Top Preset & Header Bar */}
      <section className="w-full px-4 sm:px-6 py-4 bg-surface-container-low border-b border-surface-variant space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-on-surface-variant hover:text-primary"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Directory</span>
            </Link>
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-on-surface">
              Side-by-Side Aircraft Comparison
            </h1>
          </div>

          {comparison && (
            <span
              className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold uppercase tracking-wider ${
                comparison.isCrossBodyType
                  ? "bg-primary-fixed text-on-primary-fixed"
                  : "bg-surface-container border border-surface-variant text-on-surface-variant"
              }`}
            >
              {comparison.isCrossBodyType
                ? "Cross-Body Comparison"
                : "Same-Body Comparison"}
            </span>
          )}
        </div>

        {/* Presets */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 whitespace-nowrap">
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
            Presets:
          </span>
          {PRESETS.map((preset) => {
            const active = slugA === preset.a && slugB === preset.b;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setSlugA(preset.a);
                  setSlugB(preset.b);
                }}
                className={`shrink-0 px-2.5 py-1 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                  active
                    ? "bg-primary-fixed text-on-primary-fixed font-semibold"
                    : "bg-surface-container-lowest border border-surface-variant text-on-surface-variant hover:text-primary"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Dual Side-by-Side Comparison Header */}
      <section className="px-4 sm:px-6 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left Card: Cobalt Indicator */}
          <div className="rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden flex flex-col min-w-0">
            <div className="w-full h-1.5 bg-primary-container" />
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
                  Aircraft A (Cobalt)
                </span>
                {a && (
                  <span className="px-2 py-0.5 rounded bg-surface-container border border-surface-variant font-mono text-[10px] uppercase text-on-surface-variant">
                    {a.bodyType}
                  </span>
                )}
              </div>

              <div className="relative">
                <select
                  aria-label="Select primary aircraft"
                  value={slugA}
                  onChange={(e) => setSlugA(e.target.value)}
                  className="appearance-none w-full h-10 pl-3 pr-9 rounded-lg bg-surface-container-low border border-surface-variant text-sm font-semibold text-on-surface cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {catalog.length === 0 && (
                    <option value={slugA}>{a?.name ?? slugA}</option>
                  )}
                  {catalog.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name} ({item.icaoTypeCode})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {a && (
                <AircraftThumbnail
                  src={a.imageUrl}
                  alt={a.name}
                  category={a.category}
                  className="aspect-[16/10] w-full"
                />
              )}
            </div>
          </div>

          {/* Right Card: Slate Indicator */}
          <div className="rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden flex flex-col min-w-0">
            <div className="w-full h-1.5 bg-inverse-surface" />
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Aircraft B (Slate)
                </span>
                {b && (
                  <span className="px-2 py-0.5 rounded bg-surface-container border border-surface-variant font-mono text-[10px] uppercase text-on-surface-variant">
                    {b.bodyType}
                  </span>
                )}
              </div>

              <div className="relative">
                <select
                  aria-label="Select secondary aircraft"
                  value={slugB}
                  onChange={(e) => setSlugB(e.target.value)}
                  className="appearance-none w-full h-10 pl-3 pr-9 rounded-lg bg-surface-container-low border border-surface-variant text-sm font-semibold text-on-surface cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {catalog.length === 0 && (
                    <option value={slugB}>{b?.name ?? slugB}</option>
                  )}
                  {catalog.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name} ({item.icaoTypeCode})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {b && (
                <AircraftThumbnail
                  src={b.imageUrl}
                  alt={b.name}
                  category={b.category}
                  className="aspect-[16/10] w-full"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CSV Attribute Comparison Table */}
      {comparison && (
        <section className="px-4 sm:px-6 pt-5">
          <div className="rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden">
            <div className="px-5 py-3 bg-surface-container-low border-b border-surface-variant">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                Overview &amp; Attributes
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-surface-variant font-mono text-[10px] uppercase text-on-surface-variant">
                    <th className="py-2.5 px-5 w-1/5">Attribute</th>
                    <th className="py-2.5 px-5 w-2/5 text-primary">
                      {comparison.aircraftA.name}
                    </th>
                    <th className="py-2.5 px-5 w-2/5">
                      {comparison.aircraftB.name}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-variant">
                  {comparison.attributes.map((row) => (
                    <tr key={row.label}>
                      <td className="py-2.5 px-5 font-medium text-on-surface-variant">
                        {row.label}
                      </td>
                      <td className="py-2.5 px-5 text-on-surface">
                        {row.valueA}
                      </td>
                      <td className="py-2.5 px-5 text-on-surface">
                        {row.valueB}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* 12-Column Numeric Performance Comparison Matrix */}
      <section className="px-4 sm:px-6 pt-5">
        <div className="rounded-xl bg-surface-container-lowest border border-surface-variant p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-surface-variant">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
                Performance &amp; Dimension Matrix
              </h2>
            </div>
            {a && b && (
              <div className="flex items-center gap-4 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary-container" />
                  {a.name}
                </span>
                <span className="inline-flex items-center gap-1.5 text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-sm bg-inverse-surface" />
                  {b.name}
                </span>
              </div>
            )}
          </div>

          {loading ? (
            <p className="font-mono text-xs text-on-surface-variant py-6 text-center">
              Loading comparison matrix...
            </p>
          ) : !comparison ? (
            <p className="font-mono text-xs text-error py-6 text-center">
              Unable to load comparison for the selected aircraft.
            </p>
          ) : comparison.metrics.length === 0 ? (
            <p className="font-mono text-xs text-on-surface-variant py-4 text-center">
              Numeric dimension metrics are not yet indexed for this pair — see
              Overview &amp; Attributes above.
            </p>
          ) : (
            <div className="space-y-4">
              {comparison.metrics.map((row) => (
                <div
                  key={row.key}
                  className="grid grid-cols-1 md:grid-cols-12 items-center gap-3 pb-3 border-b border-surface-variant/60 last:border-b-0 last:pb-0"
                >
                  <div className="md:col-span-3 text-sm font-medium text-on-surface">
                    {row.label}{" "}
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      ({row.unit})
                    </span>
                  </div>

                  <div className="md:col-span-7 flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <div className="flex-1 min-w-0 h-2.5 bg-surface-container-low rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-container rounded-full transition-all duration-500"
                          style={{ width: `${row.pctA}%` }}
                        />
                      </div>
                      <span className="w-20 sm:w-28 shrink-0 text-right font-mono text-[11px] sm:text-xs font-medium tabular-nums text-on-surface">
                        {row.valueA.toLocaleString()} {row.unit}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <div className="flex-1 min-w-0 h-2.5 bg-surface-container-low rounded-full overflow-hidden">
                        <div
                          className="h-full bg-inverse-surface rounded-full transition-all duration-500"
                          style={{ width: `${row.pctB}%` }}
                        />
                      </div>
                      <span className="w-20 sm:w-28 shrink-0 text-right font-mono text-[11px] sm:text-xs font-medium tabular-nums text-on-surface">
                        {row.valueB.toLocaleString()} {row.unit}
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-2 flex md:justify-end">
                    {row.deltaPct !== null ? (
                      <span
                        className={`px-2.5 py-1 rounded font-mono text-[11px] font-semibold uppercase tabular-nums ${
                          row.deltaPct > 0
                            ? "bg-tertiary-fixed text-on-tertiary-fixed"
                            : row.deltaPct < 0
                              ? "bg-surface-container text-on-surface-variant"
                              : "bg-surface-container-low text-on-surface-variant"
                        }`}
                      >
                        {row.deltaPct > 0 ? "+" : ""}
                        {row.deltaPct}%
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] text-on-surface-variant">
                        —
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

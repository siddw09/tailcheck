"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  Search,
  RefreshCw,
  X,
  PlaneTakeoff,
  PlaneLanding,
  Clock,
  ExternalLink,
  Plane,
  ArrowLeft,
} from "lucide-react";
import { WorldRadarMapLoader } from "./WorldRadarMapLoader";
import type {
  LiveFeedAircraft,
  LiveFeedResponse,
} from "@/lib/aviation/live-feed-service";
import type { LiveAircraftResponse } from "@/lib/aviation/live-service";
import type { LookupResponse } from "@/lib/aviation/lookup-service";

const FEED_LIST_COUNT = 7;

function formatEta(iso: string | null | undefined, tz?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  try {
    return (
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: tz || "UTC",
        hour12: false,
      }).format(d) + (tz ? "" : " UTC")
    );
  } catch {
    return d.toISOString().slice(11, 16) + " UTC";
  }
}

export function LiveRadarWorkspace() {
  const [feed, setFeed] = useState<LiveFeedAircraft[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);

  // Selected aircraft state (zero rerouting — stays on /)
  const [selectedSummary, setSelectedSummary] =
    useState<LiveFeedAircraft | null>(null);
  const [lookupResult, setLookupResult] = useState<LookupResponse | null>(null);
  const [liveResult, setLiveResult] = useState<LiveAircraftResponse | null>(
    null
  );
  const [detailLoading, setDetailLoading] = useState(false);

  const loadFeed = useCallback(async () => {
    setFeedLoading(true);
    try {
      const res = await fetch("/api/v1/aircraft/live-feed", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = (await res.json()) as LiveFeedResponse;
      if (json.status === "ok") {
        setFeed(json.aircraft);
      }
    } catch {
      // Retain existing aircraft markers on transient error
    } finally {
      setFeedLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadFeed();
    }, 0);
    return () => clearTimeout(t);
  }, [loadFeed]);

  const loadAircraftDetails = useCallback(async (query: string) => {
    setDetailLoading(true);
    setLookupResult(null);
    setLiveResult(null);

    try {
      const lookupRes = await fetch(
        `/api/v1/aircraft/lookup?q=${encodeURIComponent(query)}`,
        { cache: "no-store" }
      );
      const lookupJson = (await lookupRes.json()) as LookupResponse;
      setLookupResult(lookupJson);

      const hexToPoll =
        lookupJson.status !== "not_found" && lookupJson.aircraft.icaoHex
          ? lookupJson.aircraft.icaoHex
          : /^[0-9A-F]{6}$/.test(query)
            ? query
            : null;

      if (hexToPoll) {
        const liveRes = await fetch(
          `/api/v1/aircraft/${encodeURIComponent(hexToPoll)}/live`,
          { cache: "no-store" }
        );
        if (liveRes.ok) {
          const liveJson = (await liveRes.json()) as LiveAircraftResponse;
          if (liveJson.status === "ok") {
            setLiveResult(liveJson);
          }
        }
      }
    } catch {
      setSearchError("Unable to reach aircraft lookup service.");
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const handleSelectFeedAircraft = useCallback(
    (item: LiveFeedAircraft) => {
      setSearchError(null);
      setSearchInput(item.registration ?? item.icaoHex);
      setSelectedSummary(item);
      void loadAircraftDetails(item.icaoHex);
    },
    [loadAircraftDetails]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim().toUpperCase().replace(/^0X/, "");
    if (!/^[A-Z0-9-]{2,12}$/.test(cleaned)) {
      setSearchError(
        "Enter a valid 6-character ICAO hex or tail registration."
      );
      return;
    }
    setSearchError(null);

    const matchInFeed = feed.find(
      (a) =>
        a.icaoHex === cleaned ||
        a.registration === cleaned ||
        a.callsign === cleaned
    );
    setSelectedSummary(
      matchInFeed ?? {
        icaoHex: /^[0-9A-F]{6}$/.test(cleaned) ? cleaned : "",
        callsign: null,
        registration: /^[0-9A-F]{6}$/.test(cleaned) ? null : cleaned,
        type: null,
        lat: 0,
        lon: 0,
        altFt: 0,
        speedKts: 0,
        heading: 0,
      }
    );
    void loadAircraftDetails(cleaned);
  };

  const handleClosePanel = () => {
    setSelectedSummary(null);
    setLookupResult(null);
    setLiveResult(null);
    setSearchError(null);
  };

  const isSelected = selectedSummary !== null;
  const matchedAircraft =
    lookupResult && lookupResult.status !== "not_found"
      ? lookupResult.aircraft
      : null;

  const activeHex =
    liveResult?.icaoHex ??
    matchedAircraft?.icaoHex ??
    (selectedSummary?.icaoHex || null);

  const activePosition =
    liveResult?.position ??
    (selectedSummary && selectedSummary.lat !== 0
      ? {
          lat: selectedSummary.lat,
          lon: selectedSummary.lon,
          altFt: selectedSummary.altFt,
          groundSpeedKts: selectedSummary.speedKts,
          trackDeg: selectedSummary.heading,
          verticalRateFpm: 0,
          squawk: null,
        }
      : null);

  const topList = feed.slice(0, FEED_LIST_COUNT);

  return (
    <main className="flex flex-col h-[calc(100vh-3.5rem)] w-full overflow-hidden bg-background">
      {/* Top Bar: REG / HEX Search Input */}
      <div className="flex-none px-4 md:px-6 py-2.5 bg-surface-container-lowest border-b border-surface-variant">
        <form
          onSubmit={handleSearchSubmit}
          className="max-w-[1600px] mx-auto flex flex-col sm:flex-row sm:items-center gap-2"
        >
          <div className="relative flex-1 max-w-xl flex items-center">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (searchError) setSearchError(null);
              }}
              aria-label="REG or HEX aircraft search"
              placeholder="Search REG / HEX (e.g. VT-JRA, G-EZBZ, 4010EE, AE01CE)"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface-container-low border border-surface-variant font-mono text-xs uppercase text-on-surface placeholder:normal-case placeholder:text-on-surface-variant/65 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors shrink-0 cursor-pointer"
          >
            Search
          </button>

          {searchError && (
            <p className="font-mono text-xs text-error" role="alert">
              {searchError}
            </p>
          )}
        </form>
      </div>

      {/* Main Split Workspace: Default (Left List + Map) ↔ Selected (Expanded Map + Right Info Panel) */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* Default State Left Column: Refresh + 6-7 Live Aircraft Cards */}
        {!isSelected && (
          <aside className="flex-none lg:w-80 bg-surface-container-lowest border-b lg:border-b-0 lg:border-r border-surface-variant flex flex-col max-h-60 lg:max-h-none overflow-hidden">
            <div className="px-4 py-2.5 bg-surface-container-low border-b border-surface-variant flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Live Airborne Feed
              </span>
              <button
                type="button"
                onClick={() => void loadFeed()}
                disabled={feedLoading}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container-lowest border border-surface-variant hover:border-primary text-xs font-medium text-on-surface hover:text-primary transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3 h-3 ${feedLoading ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {feedLoading && topList.length === 0 ? (
                <p className="px-2 py-6 text-center font-mono text-xs text-on-surface-variant">
                  Fetching live aircraft...
                </p>
              ) : topList.length === 0 ? (
                <p className="px-2 py-6 text-center font-mono text-xs text-on-surface-variant">
                  No live aircraft returned. Try Refresh.
                </p>
              ) : (
                topList.map((item) => (
                  <button
                    key={item.icaoHex}
                    type="button"
                    data-testid={`feed-card-${item.icaoHex}`}
                    onClick={() => handleSelectFeedAircraft(item)}
                    className="w-full text-left p-3 rounded-lg bg-surface-container-low/60 hover:bg-surface-container border border-surface-variant hover:border-primary/50 transition-colors cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-on-surface tabular-nums">
                        {item.callsign ?? item.registration ?? item.icaoHex}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-surface-container-lowest border border-surface-variant font-mono text-[10px] font-medium text-primary">
                        {item.type ?? "ADS-B"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between font-mono text-[11px] text-on-surface-variant tabular-nums">
                      <span>{item.registration ?? item.icaoHex}</span>
                      <span>
                        {item.altFt.toLocaleString()} ft · {item.speedKts} kts
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </aside>
        )}

        {/* World Radar Map Canvas */}
        <div className="flex-1 min-h-[340px] min-w-0 relative">
          <WorldRadarMapLoader
            aircraft={feed}
            selectedHex={activeHex}
            selectedPosition={activePosition}
            origin={liveResult?.flight?.origin ?? null}
            destination={liveResult?.flight?.destination ?? null}
            onSelectAircraft={handleSelectFeedAircraft}
          />
        </div>

        {/* Selected State Right-Side Info Column */}
        {isSelected && (
          <aside
            data-testid="selected-aircraft-panel"
            className="flex-none lg:w-[400px] xl:w-[420px] bg-surface-container-lowest border-t lg:border-t-0 lg:border-l border-surface-variant flex flex-col max-h-[50vh] lg:max-h-none overflow-hidden"
          >
            <div className="px-4 py-2.5 bg-surface-container-low border-b border-surface-variant flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleClosePanel}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Live Feed</span>
              </button>
              <button
                type="button"
                onClick={handleClosePanel}
                aria-label="Close aircraft panel"
                className="w-7 h-7 rounded-md flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {detailLoading && !matchedAircraft && !liveResult ? (
                <p className="py-8 text-center font-mono text-xs text-on-surface-variant">
                  Loading aircraft dossier...
                </p>
              ) : (
                <>
                  {/* Photo Card (if available) */}
                  {matchedAircraft?.photo ? (
                    <div className="rounded-lg border border-surface-variant overflow-hidden bg-surface-container-low">
                      <div className="relative aspect-[16/10] w-full">
                        <Image
                          src={matchedAircraft.photo.largeUrl}
                          alt={
                            matchedAircraft.registration ??
                            matchedAircraft.icaoHex ??
                            "Aircraft"
                          }
                          fill
                          sizes="400px"
                          className="object-cover"
                        />
                      </div>
                      <div className="px-3 py-1.5 bg-surface-container-lowest border-t border-surface-variant flex items-center justify-between text-[11px] text-on-surface-variant">
                        <a
                          href={matchedAircraft.photo.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:text-primary"
                        >
                          <span>
                            Photo © {matchedAircraft.photo.photographer}
                          </span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-surface-variant bg-surface-container-low p-4 flex items-center gap-3 text-on-surface-variant">
                      <Plane className="w-5 h-5 shrink-0" />
                      <span className="text-xs">
                        No spotter photo available yet
                      </span>
                    </div>
                  )}

                  {/* Identity: Airline, Callsign, Registration, Hex */}
                  <div className="rounded-lg border border-surface-variant p-3.5 space-y-3 bg-surface-container-lowest">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                          Callsign
                        </div>
                        <div className="font-mono text-xl font-bold text-on-surface tabular-nums">
                          {liveResult?.flight?.callsign ??
                            selectedSummary.callsign ??
                            activeHex ??
                            "—"}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold uppercase ${
                          liveResult?.isLive || selectedSummary.altFt > 0
                            ? "bg-tertiary-fixed text-on-tertiary-fixed"
                            : "bg-surface-container text-on-surface-variant"
                        }`}
                      >
                        {liveResult?.isLive || selectedSummary.altFt > 0
                          ? "Live ADS-B"
                          : "On Ground"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-surface-variant text-xs">
                      <div>
                        <div className="font-mono text-[10px] uppercase text-on-surface-variant">
                          Registration
                        </div>
                        <div className="font-mono font-semibold text-on-surface tabular-nums">
                          {matchedAircraft?.registration ??
                            selectedSummary.registration ??
                            "—"}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-[10px] uppercase text-on-surface-variant">
                          ICAO24 Hex
                        </div>
                        <div className="font-mono font-semibold text-primary tabular-nums">
                          {activeHex ?? "—"}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-surface-variant space-y-1">
                      <div className="font-mono text-[10px] uppercase text-on-surface-variant">
                        Airline / Operator
                      </div>
                      <div className="flex items-center gap-2">
                        {liveResult?.airframe.tailLogoUrl && (
                          <Image
                            src={liveResult.airframe.tailLogoUrl}
                            alt={`${liveResult.airframe.operatorName ?? "Airline"} tail logo`}
                            width={20}
                            height={20}
                            className="object-contain rounded"
                          />
                        )}
                        <span className="text-sm font-medium text-on-surface">
                          {liveResult?.airframe.operatorName ??
                            matchedAircraft?.operator ??
                            "Unknown Operator"}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-surface-variant space-y-0.5">
                      <div className="font-mono text-[10px] uppercase text-on-surface-variant">
                        Aircraft Type
                      </div>
                      <div className="text-sm font-medium text-on-surface">
                        {[matchedAircraft?.manufacturer, matchedAircraft?.model]
                          .filter(Boolean)
                          .join(" ") ||
                          selectedSummary.type ||
                          "Unlisted Aircraft Type"}
                      </div>
                      {(matchedAircraft?.icaoTypeCode ||
                        selectedSummary.type) && (
                        <div className="font-mono text-[11px] text-primary">
                          ICAO:{" "}
                          {matchedAircraft?.icaoTypeCode ??
                            selectedSummary.type}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Route: Departure, Destination, ETA */}
                  <div className="rounded-lg border border-surface-variant p-3.5 bg-surface-container-low/60 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-on-surface-variant">
                          <PlaneTakeoff className="w-3 h-3" />
                          Departure
                        </div>
                        <div className="font-mono text-base font-bold text-on-surface">
                          {liveResult?.flight?.origin?.iata ??
                            liveResult?.flight?.origin?.icao ??
                            "—"}
                        </div>
                        <div className="text-[11px] text-on-surface-variant truncate">
                          {liveResult?.flight?.origin?.name ?? "Unavailable"}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-on-surface-variant">
                          Destination
                          <PlaneLanding className="w-3 h-3" />
                        </div>
                        <div className="font-mono text-base font-bold text-on-surface">
                          {liveResult?.flight?.destination?.iata ??
                            liveResult?.flight?.destination?.icao ??
                            "—"}
                        </div>
                        <div className="text-[11px] text-on-surface-variant truncate">
                          {liveResult?.flight?.destination?.name ??
                            "Unavailable"}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-surface-variant flex items-center justify-between font-mono text-xs">
                      <span className="inline-flex items-center gap-1 text-on-surface-variant">
                        <Clock className="w-3.5 h-3.5 text-primary" />
                        Estimated Landing (ETA)
                      </span>
                      <span className="font-semibold text-on-surface tabular-nums">
                        {formatEta(
                          liveResult?.flight?.etaUtc,
                          liveResult?.flight?.destination?.timezone
                        )}
                      </span>
                    </div>

                    {activePosition && (
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-surface-variant font-mono text-[11px] tabular-nums">
                        <div>
                          <div className="text-[9px] uppercase text-on-surface-variant">
                            Altitude
                          </div>
                          <div className="font-semibold text-on-surface">
                            {activePosition.altFt.toLocaleString()} ft
                          </div>
                        </div>
                        <div>
                          <div className="text-[9px] uppercase text-on-surface-variant">
                            Speed
                          </div>
                          <div className="font-semibold text-on-surface">
                            {activePosition.groundSpeedKts} kts
                          </div>
                        </div>
                        <div>
                          <div className="text-[9px] uppercase text-on-surface-variant">
                            Heading
                          </div>
                          <div className="font-semibold text-on-surface">
                            {activePosition.trackDeg}°
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}

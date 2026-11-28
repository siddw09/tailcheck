"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Radar,
  ArrowRight,
  LocateFixed,
  Radio,
  Clock,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LiveMiniMapLoader } from "@/components/aircraft/LiveMiniMapLoader";
import { LiveFlightCard } from "@/components/aircraft/LiveFlightCard";
import { IdentityCard } from "@/components/aircraft/IdentityCard";
import { RecentFlightsCard } from "@/components/aircraft/RecentFlightsCard";
import type { LiveAircraftResponse } from "@/lib/aviation/live-service";
import type { AircraftDto } from "@/lib/aviation/lookup-service";

const SAMPLE_HEXES = [
  { hex: "4010EE", label: "G-EZBZ · easyJet" },
  { hex: "8015F7", label: "VT-JRA · Air India" },
  { hex: "40621D", label: "G-STBC · British Airways" },
  { hex: "AE01CE", label: "USAF · Military" },
];

function formatUtcClock(date: Date): string {
  const h = String(date.getUTCHours()).padStart(2, "0");
  const m = String(date.getUTCMinutes()).padStart(2, "0");
  const s = String(date.getUTCSeconds()).padStart(2, "0");
  return `${h}:${m}:${s} UTC`;
}

export default function LiveTrackerPage() {
  const [inputHex, setInputHex] = useState("4010EE");
  const [activeHex, setActiveHex] = useState("4010EE");
  const [error, setError] = useState<string | null>(null);
  const [liveData, setLiveData] = useState<LiveAircraftResponse | null>(null);
  const [utcClock, setUtcClock] = useState("--:--:-- UTC");

  const fetchLive = useCallback(async (hex: string) => {
    try {
      const res = await fetch(
        `/api/v1/aircraft/${encodeURIComponent(hex)}/live`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const json = (await res.json()) as LiveAircraftResponse;
      if (json.status === "ok") {
        setLiveData(json);
      }
    } catch {
      // Keep previous telemetry on transient error
    }
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => {
      if (document.visibilityState === "visible") {
        void fetchLive(activeHex);
      }
    }, 0);

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchLive(activeHex);
      }
    }, 15_000);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void fetchLive(activeHex);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearTimeout(initial);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [activeHex, fetchLive]);

  useEffect(() => {
    const tick = () => setUtcClock(formatUtcClock(new Date()));
    const initTimer = setTimeout(tick, 0);
    const clockTimer = setInterval(tick, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(clockTimer);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputHex.trim().toUpperCase().replace(/^0X/, "");
    if (!/^[0-9A-F]{6}$/.test(cleaned)) {
      setError("Enter a valid 6-character ICAO24 hex code (e.g. 4010EE).");
      return;
    }
    setError(null);
    setActiveHex(cleaned);
  };

  const identityAircraft: AircraftDto = {
    icaoHex: activeHex,
    registration: null,
    operator: liveData?.airframe.operatorName ?? null,
    operatorCode: liveData?.airframe.operatorCode ?? null,
    country: null,
    countryCode: null,
    isMilitary: activeHex.startsWith("AE") || activeHex.startsWith("43C"),
    manufacturer: null,
    model: null,
    icaoTypeCode: null,
    photo: null,
  };

  return (
    <AppShell>
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-4">
        {/* Top Telemetry Strip & Search Control */}
        <section className="rounded-xl bg-surface-container-low border border-surface-variant p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-on-tertiary-container">
                <Radar className="w-3.5 h-3.5" />
                <span>LIVE ADS-B RADAR TRACKER</span>
              </span>
              <h1 className="text-sm sm:text-base font-semibold tracking-tight text-on-surface">
                Track Live Aircraft by ICAO24 Hex
              </h1>
            </div>

            {/* Live Telemetry Sync Flags */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-surface-container-lowest border border-surface-variant rounded-lg">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-on-tertiary-container opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-tertiary-fixed-dim" />
                </span>
                <span className="font-mono text-[10px] font-bold tracking-wider text-on-surface">
                  LIVE · 15S REFRESH
                </span>
              </div>

              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-surface-container border border-surface-variant rounded-lg font-mono text-[10px] text-on-surface-variant">
                <Radio className="w-3 h-3 text-secondary" />
                <span>1090 MHz ADS-B ACTIVE</span>
              </div>

              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-primary text-on-primary rounded-lg font-mono text-[11px] font-bold tabular-nums">
                <Clock className="w-3 h-3" />
                <span>{utcClock}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <form onSubmit={handleSubmit} className="flex-1 max-w-xl space-y-1.5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1 flex items-center">
                  <LocateFixed className="w-4 h-4 text-secondary absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={inputHex}
                    onChange={(e) => {
                      setInputHex(e.target.value);
                      if (error) setError(null);
                    }}
                    aria-label="ICAO24 Hex Code"
                    placeholder="Enter 6-char ICAO24 hex (e.g. 4010EE)"
                    className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container-lowest border border-surface-variant font-mono text-xs sm:text-sm uppercase text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 px-4 rounded-lg bg-primary-container hover:bg-primary text-on-primary font-mono text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
                >
                  Track Hex
                </button>
                <div className="hidden xl:flex items-center gap-1.5 px-2.5 h-10 bg-surface-container border border-surface-variant rounded-lg font-mono text-[11px] text-on-surface-variant shrink-0">
                  <span className="text-secondary font-semibold">HEX</span>
                  <span className="tracking-wider text-on-surface font-bold">
                    {activeHex}
                  </span>
                </div>
              </div>
              {error && (
                <p className="font-mono text-xs text-error" role="alert">
                  {error}
                </p>
              )}
            </form>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                  Quick Hex:
                </span>
                {SAMPLE_HEXES.map((item) => (
                  <button
                    key={item.hex}
                    type="button"
                    onClick={() => {
                      setInputHex(item.hex);
                      setError(null);
                      setActiveHex(item.hex);
                    }}
                    className={`px-2 py-1 rounded-md border font-mono text-[11px] transition-colors ${
                      activeHex === item.hex
                        ? "bg-surface-container-lowest border-primary text-primary font-semibold"
                        : "bg-surface-container-lowest/70 border-surface-variant text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {item.hex} · {item.label}
                  </button>
                ))}
              </div>

              <Link
                href={`/aircraft/${activeHex}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-surface-variant font-mono text-xs font-medium text-primary hover:bg-surface-container transition-colors shrink-0"
              >
                <span>Full Dossier ({activeHex})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* 60% / 40% Split-View Workspace */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch">
          {/* Left Panel: Tactical Radar Canvas (60%) */}
          <div className="lg:w-[60%] flex flex-col">
            <LiveMiniMapLoader
              icaoHex={activeHex}
              isLive={liveData?.isLive ?? false}
              position={liveData?.position ?? null}
              origin={liveData?.flight?.origin ?? null}
              destination={liveData?.flight?.destination ?? null}
              className="w-full h-full"
              heightClassName="h-80 sm:h-96 lg:min-h-[540px] lg:flex-1"
            />
          </div>

          {/* Right Panel: Stacked Live Flight Dossier (40%) */}
          <div className="lg:w-[40%] flex flex-col gap-4">
            <IdentityCard
              aircraft={identityAircraft}
              sourceLabel="adsb.lol"
              yearBuilt={liveData?.airframe.yearBuilt}
              airframeAgeYears={liveData?.airframe.airframeAgeYears}
              tailLogoUrl={liveData?.airframe.tailLogoUrl}
              isLive={liveData?.isLive ?? false}
              className="w-full"
              compact
            />

            <LiveFlightCard
              icaoHex={activeHex}
              isLive={liveData?.isLive ?? false}
              position={liveData?.position ?? null}
              flight={liveData?.flight ?? null}
              className="w-full"
            />

            <RecentFlightsCard
              flights={liveData?.recentFlights ?? []}
              className="w-full"
            />
          </div>
        </div>
      </main>
    </AppShell>
  );
}

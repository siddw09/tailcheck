"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Radar, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LiveMiniMapLoader } from "@/components/aircraft/LiveMiniMapLoader";
import { LiveFlightCard } from "@/components/aircraft/LiveFlightCard";
import { RecentFlightsCard } from "@/components/aircraft/RecentFlightsCard";
import type { LiveAircraftResponse } from "@/lib/aviation/live-service";

const SAMPLE_HEXES = [
  { hex: "4010EE", label: "G-EZBZ · easyJet" },
  { hex: "8015F7", label: "VT-JRA · Air India" },
  { hex: "40621D", label: "G-STBC · British Airways" },
  { hex: "AE01CE", label: "USAF · Military" },
];

export default function LiveTrackerPage() {
  const [inputHex, setInputHex] = useState("4010EE");
  const [activeHex, setActiveHex] = useState("4010EE");
  const [error, setError] = useState<string | null>(null);
  const [liveData, setLiveData] = useState<LiveAircraftResponse | null>(null);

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

  return (
    <AppShell>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Header + Hex Search */}
        <section className="rounded-xl bg-surface-container-lowest border border-surface-variant p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-on-tertiary-container">
                <Radar className="w-3.5 h-3.5" />
                <span>LIVE ADS-B RADAR TRACKER · 15S POLLING</span>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-on-surface">
                Track Live Aircraft by ICAO24 Hex
              </h1>
            </div>

            <Link
              href={`/aircraft/${activeHex}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low border border-surface-variant font-mono text-xs font-medium text-primary hover:bg-surface-container transition-colors"
            >
              <span>Full Dossier ({activeHex})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={inputHex}
                onChange={(e) => {
                  setInputHex(e.target.value);
                  if (error) setError(null);
                }}
                aria-label="ICAO24 Hex Code"
                placeholder="Enter 6-char ICAO24 hex (e.g. 4010EE)"
                className="flex-1 h-11 px-3.5 rounded-lg bg-surface-container-low border border-surface-variant font-mono text-sm uppercase text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                className="h-11 px-5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-sm font-medium transition-colors shrink-0"
              >
                Track Hex
              </button>
            </div>
            {error && (
              <p className="font-mono text-xs text-error" role="alert">
                {error}
              </p>
            )}
          </form>

          <div className="flex flex-wrap items-center gap-2">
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
                className={`px-2.5 py-1 rounded-md border font-mono text-xs transition-colors ${
                  activeHex === item.hex
                    ? "bg-surface-container-high border-primary text-primary font-semibold"
                    : "bg-surface-container-low border-surface-variant text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {item.hex} · {item.label}
              </button>
            ))}
          </div>
        </section>

        {/* Live Map + Telemetry + Recent Flights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <LiveMiniMapLoader
            icaoHex={activeHex}
            isLive={liveData?.isLive ?? false}
            position={liveData?.position ?? null}
            origin={liveData?.flight?.origin ?? null}
            destination={liveData?.flight?.destination ?? null}
          />

          <LiveFlightCard
            icaoHex={activeHex}
            isLive={liveData?.isLive ?? false}
            position={liveData?.position ?? null}
            flight={liveData?.flight ?? null}
          />

          <RecentFlightsCard flights={liveData?.recentFlights ?? []} />
        </div>
      </main>
    </AppShell>
  );
}

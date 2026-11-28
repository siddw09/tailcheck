"use client";

import { useEffect, useState, useCallback } from "react";
import type { AircraftDto } from "@/lib/aviation/lookup-service";
import type { LiveAircraftResponse } from "@/lib/aviation/live-service";
import { IdentityCard } from "./IdentityCard";
import { PhotoCard } from "./PhotoCard";
import { SpecStrip } from "./SpecStrip";
import { MilitaryFallbackCard } from "./MilitaryFallbackCard";
import { LiveMiniMapLoader } from "./LiveMiniMapLoader";
import { LiveFlightCard } from "./LiveFlightCard";
import { RecentFlightsCard } from "./RecentFlightsCard";

interface AircraftLiveDossierProps {
  aircraft: AircraftDto;
  sourceLabel: string;
  isPartialMatch: boolean;
  queryLabel: string;
}

const POLL_INTERVAL_MS = 15_000;

export function AircraftLiveDossier({
  aircraft,
  sourceLabel,
  isPartialMatch,
  queryLabel,
}: AircraftLiveDossierProps) {
  const icaoHex = aircraft.icaoHex;
  const [liveData, setLiveData] = useState<LiveAircraftResponse | null>(null);

  const fetchLive = useCallback(async () => {
    if (!icaoHex) return;
    try {
      const res = await fetch(
        `/api/v1/aircraft/${encodeURIComponent(icaoHex)}/live`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const json = (await res.json()) as LiveAircraftResponse;
      if (json.status === "ok") {
        setLiveData(json);
      }
    } catch {
      // Ignore transient network errors during background polling
    }
  }, [icaoHex]);

  useEffect(() => {
    if (!icaoHex) return;

    let timer: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        if (document.visibilityState === "visible") {
          void fetchLive();
        }
      }, POLL_INTERVAL_MS);
    };

    const initialTimer = setTimeout(() => {
      if (document.visibilityState === "visible") {
        void fetchLive();
      }
    }, 0);

    startPolling();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchLive();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearTimeout(initialTimer);
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [icaoHex, fetchLive]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {isPartialMatch && <MilitaryFallbackCard aircraft={aircraft} />}

      <IdentityCard
        aircraft={aircraft}
        sourceLabel={sourceLabel}
        yearBuilt={liveData?.airframe.yearBuilt}
        airframeAgeYears={liveData?.airframe.airframeAgeYears}
        tailLogoUrl={liveData?.airframe.tailLogoUrl}
        isLive={liveData?.isLive}
      />

      <PhotoCard
        photo={aircraft.photo}
        altLabel={aircraft.registration ?? aircraft.icaoHex ?? queryLabel}
      />

      {icaoHex && (
        <>
          <LiveMiniMapLoader
            icaoHex={icaoHex}
            isLive={liveData?.isLive ?? false}
            position={liveData?.position ?? null}
            origin={liveData?.flight?.origin ?? null}
            destination={liveData?.flight?.destination ?? null}
          />

          <LiveFlightCard
            icaoHex={icaoHex}
            isLive={liveData?.isLive ?? false}
            position={liveData?.position ?? null}
            flight={liveData?.flight ?? null}
          />
        </>
      )}

      <SpecStrip aircraft={aircraft} sourceLabel={sourceLabel} />

      {icaoHex && (
        <RecentFlightsCard flights={liveData?.recentFlights ?? []} />
      )}
    </div>
  );
}

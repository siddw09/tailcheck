"use client";

import dynamic from "next/dynamic";
import type { LivePosition, LiveAirportSummary } from "@/lib/aviation/live-service";

const DynamicLiveMiniMap = dynamic(
  () => import("./LiveMiniMap").then((mod) => mod.LiveMiniMap),
  {
    ssr: false,
    loading: () => (
      <section className="lg:col-span-7 rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden">
        <div className="px-4 py-2.5 bg-surface-container-low border-b border-surface-variant">
          <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            Live ADS-B Mini-Map
          </span>
        </div>
        <div className="h-64 sm:h-72 w-full bg-surface-container-low animate-pulse" />
      </section>
    ),
  }
);

interface LiveMiniMapLoaderProps {
  icaoHex: string;
  isLive: boolean;
  position: LivePosition | null;
  origin: LiveAirportSummary | null;
  destination: LiveAirportSummary | null;
  className?: string;
  heightClassName?: string;
}

export function LiveMiniMapLoader(props: LiveMiniMapLoaderProps) {
  return <DynamicLiveMiniMap {...props} />;
}

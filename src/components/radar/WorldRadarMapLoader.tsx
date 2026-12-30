"use client";

import dynamic from "next/dynamic";
import type { LiveFeedAircraft } from "@/lib/aviation/live-feed-service";
import type {
  LiveAirportSummary,
  LivePosition,
} from "@/lib/aviation/live-service";

const DynamicWorldRadarMap = dynamic(
  () => import("./WorldRadarMap").then((mod) => mod.WorldRadarMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[420px] flex items-center justify-center bg-surface-container-low font-mono text-xs text-on-surface-variant">
        Loading Live World Radar Map...
      </div>
    ),
  }
);

interface WorldRadarMapLoaderProps {
  aircraft: LiveFeedAircraft[];
  selectedHex: string | null;
  selectedPosition: LivePosition | null;
  origin: LiveAirportSummary | null;
  destination: LiveAirportSummary | null;
  onSelectAircraft: (item: LiveFeedAircraft) => void;
}

export function WorldRadarMapLoader(props: WorldRadarMapLoaderProps) {
  return <DynamicWorldRadarMap {...props} />;
}

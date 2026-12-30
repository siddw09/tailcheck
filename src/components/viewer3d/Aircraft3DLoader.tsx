"use client";

import dynamic from "next/dynamic";
import type { AirframeShape } from "@/lib/db/models/LiveryAsset";
import type { LiveryOptionDto } from "@/lib/aviation/livery-service";
import type { CameraPreset } from "./Aircraft3DCanvas";

const DynamicAircraft3DCanvas = dynamic(
  () => import("./Aircraft3DCanvas").then((mod) => mod.Aircraft3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center font-mono text-xs text-on-surface-variant">
        Initializing 3D Studio Viewport...
      </div>
    ),
  }
);

interface Aircraft3DLoaderProps {
  meshUrl: string;
  shape: AirframeShape;
  livery: LiveryOptionDto;
  preset: CameraPreset;
  wireframe?: boolean;
  studioBoost?: boolean;
  preloadUrls?: string[];
}

export function Aircraft3DLoader(props: Aircraft3DLoaderProps) {
  return <DynamicAircraft3DCanvas {...props} />;
}

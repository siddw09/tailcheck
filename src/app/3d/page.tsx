"use client";

import { useState, useEffect } from "react";
import {
  Palette,
  Rotate3d,
  SlidersHorizontal,
  ChevronDown,
  Grid2x2,
  SunMedium,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Aircraft3DLoader } from "@/components/viewer3d/Aircraft3DLoader";
import type { CameraPreset } from "@/components/viewer3d/Aircraft3DCanvas";
import type { LiveryAssetDto } from "@/lib/aviation/livery-service";

const CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: "hero", label: "3/4 Hero" },
  { id: "side", label: "Side Profile" },
  { id: "top", label: "Top Ortho" },
  { id: "nose", label: "Nose Head-on" },
];

export default function LiveryViewerPage() {
  const [assets, setAssets] = useState<LiveryAssetDto[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("airbus-a350-900");
  const [selectedLiveryId, setSelectedLiveryId] = useState("air-india-vista");
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("hero");
  const [wireframe, setWireframe] = useState(false);
  const [studioBoost, setStudioBoost] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/v1/liveries", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as {
          status: string;
          items: LiveryAssetDto[];
        };
        if (json.status === "ok" && json.items.length > 0) {
          setAssets(json.items);
        }
      } catch {
        // Keep loading state cleanly on transient error
      }
    })();
  }, []);

  const currentAsset =
    assets.find((a) => a.modelSlug === selectedSlug) ?? assets[0] ?? null;

  const currentLivery =
    currentAsset?.liveries.find((l) => l.id === selectedLiveryId) ??
    currentAsset?.liveries.find(
      (l) => l.id === currentAsset.defaultLiveryId
    ) ??
    currentAsset?.liveries[0] ??
    null;

  const handleModelChange = (slug: string) => {
    setSelectedSlug(slug);
    const nextAsset = assets.find((a) => a.modelSlug === slug);
    if (nextAsset) {
      setSelectedLiveryId(nextAsset.defaultLiveryId);
    }
  };

  return (
    <AppShell>
      <main className="relative flex flex-col w-full h-[calc(100vh-3.5rem)] bg-surface overflow-hidden select-none">
        {/* CAD Coordinate Grid Backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(var(--color-outline-variant) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        {/* Corner Technical Coordinate Readouts */}
        <div
          aria-hidden="true"
          className="hidden lg:flex flex-col gap-0.5 absolute left-6 top-1/4 font-mono text-[10px] text-outline tracking-wider pointer-events-none"
        >
          <span>GRID_X: +044.2081</span>
          <span>GRID_Y: -012.9830</span>
          <span>AZIMUTH: 312.4°</span>
        </div>
        <div
          aria-hidden="true"
          className="hidden lg:flex flex-col gap-0.5 items-end absolute right-6 top-1/3 font-mono text-[10px] text-outline tracking-wider pointer-events-none"
        >
          <span>DATUM: WGS-84 / STUDIO</span>
          <span>MESH: GLTF 2.0 BINARY</span>
          <span>PBR: REAL-TIME WEBGL</span>
        </div>

        {/* Floating Top Bar Controls */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 pt-4 pointer-events-none">
          {/* Top-Left: Model Switcher & Telemetry Badge */}
          <div className="flex flex-wrap items-center gap-2.5 pointer-events-auto">
            <div className="bg-surface-container-lowest/95 backdrop-blur-md border border-surface-variant rounded-xl px-3 py-1.5 shadow-sm flex items-center gap-2.5">
              <div className="relative">
                <select
                  aria-label="Select 3D aircraft model"
                  value={selectedSlug}
                  onChange={(e) => handleModelChange(e.target.value)}
                  className="appearance-none pr-6 bg-transparent text-sm font-semibold text-on-surface cursor-pointer focus:outline-none"
                >
                  {assets.length === 0 && (
                    <option value="airbus-a350-900">Airbus A350-900</option>
                  )}
                  {assets.map((asset) => (
                    <option key={asset.modelSlug} value={asset.modelSlug}>
                      {asset.modelName}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {currentAsset && (
                <>
                  <div className="h-4 w-px bg-surface-variant" />
                  <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono text-[10px] font-semibold uppercase tracking-wider">
                    {currentAsset.airframeShape.replace("_", "-")} · ICAO{" "}
                    {currentAsset.icaoTypeCode}
                  </span>
                </>
              )}
            </div>

            {currentAsset && (
              <div className="hidden xl:flex items-center gap-2 bg-surface-container-lowest/90 backdrop-blur-md border border-surface-variant rounded-xl px-3 py-2 shadow-sm font-mono text-[10px] text-on-surface-variant">
                <SlidersHorizontal className="w-3.5 h-3.5 text-secondary" />
                <span>{currentAsset.specSummary}</span>
              </div>
            )}
          </div>

          {/* Top-Right: Camera Angle Presets & Studio Tool Toggles */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <div className="bg-surface-container-lowest/95 backdrop-blur-md border border-surface-variant rounded-xl p-1 shadow-sm flex items-center gap-1">
              {CAMERA_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setCameraPreset(preset.id)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-mono text-[10px] font-semibold transition-colors ${
                    cameraPreset === preset.id
                      ? "bg-primary-container text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:bg-surface-container"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="hidden sm:flex bg-surface-container-lowest/95 backdrop-blur-md border border-surface-variant rounded-xl p-1 shadow-sm items-center gap-1">
              <button
                type="button"
                aria-label="Toggle wireframe"
                title="Toggle Studio Wireframe"
                onClick={() => setWireframe((w) => !w)}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                  wireframe
                    ? "bg-primary-container text-on-primary"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <Grid2x2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Toggle studio lighting"
                title="Toggle High-Key Studio Lighting"
                onClick={() => setStudioBoost((s) => !s)}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                  studioBoost
                    ? "bg-primary-container text-on-primary"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <SunMedium className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Center 3D Studio Canvas */}
        <div className="relative flex-1 min-h-0 w-full">
          {currentAsset && currentLivery ? (
            <Aircraft3DLoader
              meshUrl={currentAsset.meshUrl ?? "/models/a350.glb"}
              shape={currentAsset.airframeShape}
              livery={currentLivery}
              preset={cameraPreset}
              wireframe={wireframe}
              studioBoost={studioBoost}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-mono text-xs text-on-surface-variant">
              Loading 3D Livery Studio...
            </div>
          )}

          {/* Drag & Orbit Indicator Pill */}
          <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/90 backdrop-blur-md border border-surface-variant shadow-sm">
            <Rotate3d className="w-3.5 h-3.5 text-secondary" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant font-medium">
              Drag to Rotate · Scroll to Zoom
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim" />
          </div>

          {/* Bottom-Left Livery Reference Watermark */}
          {currentLivery && (
            <div className="pointer-events-none absolute bottom-4 left-4 sm:left-6 z-10 flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim" />
                <span className="font-mono text-[11px] font-semibold text-on-surface uppercase">
                  {currentLivery.airlineName} · LIVERY REF{" "}
                  {currentLivery.sampleReg}
                </span>
              </div>
              <p className="font-mono text-[10px] text-on-surface-variant">
                {currentLivery.liveryName} · {currentLivery.operatorCode}
              </p>
            </div>
          )}

          {/* Bottom-Right Studio Readout & Model Attribution */}
          <div className="pointer-events-none hidden md:flex flex-col items-end gap-0.5 absolute bottom-4 right-6 z-10 font-mono text-[10px] text-on-surface-variant">
            <span>FOV: 38.5° · PBR STUDIO</span>
            {currentAsset?.modelAttribution && (
              <span>3D MESH: {currentAsset.modelAttribution}</span>
            )}
          </div>
        </div>

        {/* Floating Bottom Airline Livery Dock */}
        <div className="relative z-20 w-full flex justify-center pb-4 px-4 sm:px-6 pointer-events-none">
          <div className="w-full max-w-4xl bg-surface-container-lowest/95 backdrop-blur-md border border-surface-variant rounded-full px-4 sm:px-5 py-2 shadow-lg flex items-center gap-3 pointer-events-auto">
            <div className="hidden sm:flex items-center gap-2 pr-3 border-r border-surface-variant shrink-0">
              <Palette className="w-4 h-4 text-on-surface-variant" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant">
                Livery Repertory
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 flex-1">
              {(currentAsset?.liveries ?? []).map((livery) => {
                const isActive = currentLivery?.id === livery.id;
                return (
                  <button
                    key={livery.id}
                    type="button"
                    onClick={() => setSelectedLiveryId(livery.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-surface-container text-primary font-semibold border border-primary/40"
                        : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                    }`}
                  >
                    <span className="flex items-center -space-x-1 shrink-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full ring-1 ring-surface-container-lowest"
                        style={{ backgroundColor: livery.tailColor }}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-full ring-1 ring-surface-container-lowest"
                        style={{ backgroundColor: livery.accentColor }}
                      />
                    </span>
                    <span>{livery.airlineName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </AppShell>
  );
}

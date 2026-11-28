"use client";

import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Radar, Plus, Minus, LocateFixed, Radio, Layers } from "lucide-react";
import type { LivePosition, LiveAirportSummary } from "@/lib/aviation/live-service";

interface LiveMiniMapProps {
  icaoHex: string;
  isLive: boolean;
  position: LivePosition | null;
  origin: LiveAirportSummary | null;
  destination: LiveAirportSummary | null;
  className?: string;
  heightClassName?: string;
}

function getBasemapStyleUrl(isDark: boolean): string {
  return isDark
    ? "https://tiles.openfreemap.org/styles/dark"
    : "https://tiles.openfreemap.org/styles/positron";
}

export function LiveMiniMap({
  icaoHex,
  isLive,
  position,
  origin,
  destination,
  className = "lg:col-span-7",
  heightClassName = "h-72 sm:h-80",
}: LiveMiniMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);

  useEffect(() => {
    if (!isLive || !position || !containerRef.current) {
      return;
    }

    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");
    const isDark = document.documentElement.classList.contains("dark");
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: getBasemapStyleUrl(isDark),
      center: [position.lon, position.lat],
      zoom: 5,
      attributionControl: false,
    });

    const markerEl = document.createElement("div");
    markerEl.setAttribute("aria-label", `Live position for ${icaoHex}`);
    markerEl.style.width = "28px";
    markerEl.style.height = "28px";
    markerEl.style.display = "flex";
    markerEl.style.alignItems = "center";
    markerEl.style.justifyContent = "center";
    markerEl.style.transform = `rotate(${position.trackDeg}deg)`;
    markerEl.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="${
      isDark ? "#60A5FA" : "#1D4ED8"
    }" stroke="#FFFFFF" stroke-width="1.5"><path d="M12 2l3 8 7 3-7 2-1 7-2-2-2 2-1-7-7-2 7-3z"/></svg>`;

    const marker = new maplibregl.Marker({ element: markerEl })
      .setLngLat([position.lon, position.lat])
      .addTo(map);

    map.on("load", () => {
      if (
        origin?.lat != null &&
        origin?.lon != null &&
        destination?.lat != null &&
        destination?.lon != null
      ) {
        map.addSource("route-arc", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: [
                [origin.lon, origin.lat],
                [position.lon, position.lat],
                [destination.lon, destination.lat],
              ],
            },
          },
        });

        map.addLayer({
          id: "route-arc-line",
          type: "line",
          source: "route-arc",
          paint: {
            "line-color": isDark ? "#60A5FA" : "#1D4ED8",
            "line-width": 2,
            "line-dasharray": [2, 2],
          },
        });
      }
    });

    mapRef.current = map;
    markerRef.current = marker;

    const handleThemeChange = () => {
      const darkNow = document.documentElement.classList.contains("dark");
      map.setStyle(getBasemapStyleUrl(darkNow));
    };
    window.addEventListener("tailcheck-theme-change", handleThemeChange);

    return () => {
      window.removeEventListener("tailcheck-theme-change", handleThemeChange);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Initialize map when live state toggles on; live updates handled in effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLive, icaoHex]);

  useEffect(() => {
    if (!isLive || !position || !mapRef.current || !markerRef.current) {
      return;
    }

    markerRef.current.setLngLat([position.lon, position.lat]);
    const el = markerRef.current.getElement();
    el.style.transform = `rotate(${position.trackDeg}deg)`;
    mapRef.current.easeTo({
      center: [position.lon, position.lat],
      duration: 600,
    });
  }, [isLive, position]);

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleCenter = () => {
    if (mapRef.current && position) {
      mapRef.current.flyTo({ center: [position.lon, position.lat], zoom: 5 });
    }
  };

  return (
    <section
      className={`${className} rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden flex flex-col`}
    >
      {/* Tactical Radar Micro-Header */}
      <div className="flex-none px-4 py-2 bg-surface-container-low border-b border-surface-variant flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1.5 h-3 bg-primary rounded-full shrink-0" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-on-surface truncate">
            Tactical Radar · En-Route Flight Path
          </span>
        </div>
        <span className="px-1.5 py-0.5 rounded bg-surface-container font-mono text-[10px] uppercase tracking-wider text-on-surface-variant tabular-nums shrink-0">
          {isLive && position
            ? `${position.lat.toFixed(3)}°, ${position.lon.toFixed(3)}°`
            : "NO ACTIVE SIGNAL"}
        </span>
      </div>

      {isLive && position ? (
        <div className={`relative ${heightClassName} w-full bg-surface-container`}>
          <div
            ref={containerRef}
            className="w-full h-full"
            data-testid="live-minimap-canvas"
          />

          {/* Top-Left Floating Telemetry HUD Glass Pills */}
          <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[85%] z-20">
            <span className="px-2.5 py-1 rounded-md bg-surface-container-lowest/95 backdrop-blur-md border border-surface-variant shadow-sm font-mono text-[10px] font-medium text-on-surface tabular-nums inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary-container" />
              <span className="text-on-surface-variant">ALT</span>
              <span className="font-bold">{position.altFt.toLocaleString()} FT</span>
            </span>
            <span className="px-2.5 py-1 rounded-md bg-surface-container-lowest/95 backdrop-blur-md border border-surface-variant shadow-sm font-mono text-[10px] font-medium text-on-surface tabular-nums inline-flex items-center gap-1.5">
              <span className="text-on-surface-variant">GS</span>
              <span className="font-bold">{position.groundSpeedKts} KTS</span>
            </span>
            <span className="px-2.5 py-1 rounded-md bg-surface-container-lowest/95 backdrop-blur-md border border-surface-variant shadow-sm font-mono text-[10px] font-medium text-on-surface tabular-nums inline-flex items-center gap-1.5">
              <span className="text-on-surface-variant">HDG</span>
              <span className="font-bold">{position.trackDeg}°</span>
            </span>
            {position.squawk && (
              <span className="px-2.5 py-1 rounded-md bg-surface-container-lowest/95 backdrop-blur-md border border-surface-variant shadow-sm font-mono text-[10px] font-medium text-on-surface tabular-nums inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim" />
                <span className="text-on-surface-variant">SQK</span>
                <span className="font-bold">{position.squawk}</span>
              </span>
            )}
          </div>

          {/* Bottom-Left Beacon Coordinates */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-20 hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container-lowest/90 backdrop-blur border border-surface-variant shadow-sm font-mono text-[10px] text-on-surface-variant tabular-nums">
            <Radio className="w-3.5 h-3.5 text-tertiary-fixed-dim" />
            <span>
              BEACON LAT: {position.lat.toFixed(4)}° · LON: {position.lon.toFixed(4)}°
            </span>
          </div>

          {/* Bottom-Right Map Utility Controls */}
          <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5">
            <div className="flex bg-surface-container-lowest/95 backdrop-blur rounded-md border border-surface-variant shadow-sm p-0.5">
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="Zoom in"
                className="w-7 h-7 flex items-center justify-center hover:bg-surface-container rounded text-on-surface transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="Zoom out"
                className="w-7 h-7 flex items-center justify-center hover:bg-surface-container rounded text-on-surface transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleCenter}
                aria-label="Center flight"
                className="w-7 h-7 flex items-center justify-center hover:bg-surface-container rounded text-on-surface transition-colors"
              >
                <LocateFixed className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-surface-container-lowest/95 backdrop-blur border border-surface-variant shadow-sm font-mono text-[10px] font-medium text-on-surface">
              <Layers className="w-3.5 h-3.5 text-secondary" />
              <span>ADS-B</span>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`${heightClassName} w-full bg-surface-container-low flex flex-col items-center justify-center p-6 text-center gap-2`}
        >
          <div className="w-10 h-10 rounded-full bg-surface-container border border-surface-variant flex items-center justify-center text-on-surface-variant">
            <Radar className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-on-surface">
            Aircraft On Ground or Out of Coverage
          </p>
          <p className="text-xs text-on-surface-variant max-w-sm">
            No live ADS-B position is currently broadcast for{" "}
            <span className="font-mono font-semibold">{icaoHex}</span>. Polling
            automatically resumes when airborne.
          </p>
        </div>
      )}
    </section>
  );
}

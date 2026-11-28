"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Radar } from "lucide-react";
import type { LivePosition, LiveAirportSummary } from "@/lib/aviation/live-service";

interface LiveMiniMapProps {
  icaoHex: string;
  isLive: boolean;
  position: LivePosition | null;
  origin: LiveAirportSummary | null;
  destination: LiveAirportSummary | null;
}

function buildBasemapStyle(isDark: boolean): maplibregl.StyleSpecification {
  const tileUrl = isDark
    ? "https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

  return {
    version: 8,
    sources: {
      "carto-tiles": {
        type: "raster",
        tiles: [tileUrl],
        tileSize: 256,
        attribution: "© OpenStreetMap contributors © CARTO",
      },
    },
    layers: [
      {
        id: "carto-basemap",
        type: "raster",
        source: "carto-tiles",
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  };
}

export function LiveMiniMap({
  icaoHex,
  isLive,
  position,
  origin,
  destination,
}: LiveMiniMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);

  useEffect(() => {
    if (!isLive || !position || !containerRef.current) {
      return;
    }

    const isDark = document.documentElement.classList.contains("dark");
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildBasemapStyle(isDark),
      center: [position.lon, position.lat],
      zoom: 5,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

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

    return () => {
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

  return (
    <section className="lg:col-span-7 rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden flex flex-col">
      <div className="px-4 py-2.5 bg-surface-container-low border-b border-surface-variant flex items-center justify-between">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          Live ADS-B Mini-Map
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant tabular-nums">
          {isLive && position
            ? `${position.lat.toFixed(3)}°, ${position.lon.toFixed(3)}°`
            : "NO ACTIVE SIGNAL"}
        </span>
      </div>

      {isLive && position ? (
        <div className="relative h-64 sm:h-72 w-full bg-surface-container">
          <div ref={containerRef} className="w-full h-full" data-testid="live-minimap-canvas" />
          <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-1.5">
            <span className="px-2 py-1 rounded-md bg-surface-container-lowest/90 backdrop-blur border border-surface-variant font-mono text-[10px] font-medium text-on-surface tabular-nums">
              ALT {position.altFt.toLocaleString()} FT
            </span>
            <span className="px-2 py-1 rounded-md bg-surface-container-lowest/90 backdrop-blur border border-surface-variant font-mono text-[10px] font-medium text-on-surface tabular-nums">
              GS {position.groundSpeedKts} KTS
            </span>
            <span className="px-2 py-1 rounded-md bg-surface-container-lowest/90 backdrop-blur border border-surface-variant font-mono text-[10px] font-medium text-on-surface tabular-nums">
              HDG {position.trackDeg}°
            </span>
            {position.squawk && (
              <span className="px-2 py-1 rounded-md bg-surface-container-lowest/90 backdrop-blur border border-surface-variant font-mono text-[10px] font-medium text-on-surface tabular-nums">
                SQK {position.squawk}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="h-64 sm:h-72 w-full bg-surface-container-low flex flex-col items-center justify-center p-6 text-center gap-2">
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

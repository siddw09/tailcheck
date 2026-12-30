"use client";

import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Plus, Minus, Globe } from "lucide-react";
import type { LiveFeedAircraft } from "@/lib/aviation/live-feed-service";
import type {
  LiveAirportSummary,
  LivePosition,
} from "@/lib/aviation/live-service";

interface WorldRadarMapProps {
  aircraft: LiveFeedAircraft[];
  selectedHex: string | null;
  selectedPosition: LivePosition | null;
  origin: LiveAirportSummary | null;
  destination: LiveAirportSummary | null;
  onSelectAircraft: (item: LiveFeedAircraft) => void;
}

function getBasemapStyleUrl(isDark: boolean): string {
  return isDark
    ? "https://tiles.openfreemap.org/styles/dark"
    : "https://tiles.openfreemap.org/styles/positron";
}

function buildPlaneSvg(isSelected: boolean, isDark: boolean): string {
  const fill = isSelected ? "#10B981" : isDark ? "#60A5FA" : "#1D4ED8";
  const stroke = isSelected ? "#FFFFFF" : isDark ? "#0F172A" : "#FFFFFF";
  const size = isSelected ? 26 : 18;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"><path d="M12 2l2.6 7.5L21 12l-6.4 2L13 21l-1-1.5L11 21l-1.6-7L3 12l6.4-2.5z"/></svg>`;
}

export function WorldRadarMap({
  aircraft,
  selectedHex,
  selectedPosition,
  origin,
  destination,
  onSelectAircraft,
}: WorldRadarMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const onSelectRef = useRef(onSelectAircraft);

  useEffect(() => {
    onSelectRef.current = onSelectAircraft;
  }, [onSelectAircraft]);

  // Initialize MapLibre once
  useEffect(() => {
    if (!containerRef.current) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");
    const isDark = document.documentElement.classList.contains("dark");
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: getBasemapStyleUrl(isDark),
      center: [35, 28],
      zoom: 2.1,
      minZoom: 1.2,
      cooperativeGestures: true,
      attributionControl: false,
    });

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(containerRef.current);

    const handleThemeChange = () => {
      const darkNow = document.documentElement.classList.contains("dark");
      map.setStyle(getBasemapStyleUrl(darkNow));
    };
    window.addEventListener("tailcheck-theme-change", handleThemeChange);

    const markers = markersRef.current;
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("tailcheck-theme-change", handleThemeChange);
      for (const marker of markers.values()) {
        marker.remove();
      }
      markers.clear();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Resize map smoothly when left/right panels expand or collapse
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t = setTimeout(() => map.resize(), 220);
    return () => clearTimeout(t);
  }, [selectedHex]);

  // Sync aircraft markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const isDark = document.documentElement.classList.contains("dark");
    const activeSet = new Set<string>();

    const allItems: LiveFeedAircraft[] = [...aircraft];
    if (
      selectedHex &&
      selectedPosition &&
      !allItems.some((a) => a.icaoHex === selectedHex)
    ) {
      allItems.push({
        icaoHex: selectedHex,
        callsign: null,
        registration: null,
        type: null,
        lat: selectedPosition.lat,
        lon: selectedPosition.lon,
        altFt: selectedPosition.altFt,
        speedKts: selectedPosition.groundSpeedKts,
        heading: selectedPosition.trackDeg,
      });
    }

    for (const ac of allItems) {
      activeSet.add(ac.icaoHex);
      const isSelected = selectedHex === ac.icaoHex;
      const lat = isSelected && selectedPosition ? selectedPosition.lat : ac.lat;
      const lon = isSelected && selectedPosition ? selectedPosition.lon : ac.lon;
      const heading =
        isSelected && selectedPosition ? selectedPosition.trackDeg : ac.heading;

      const existing = markersRef.current.get(ac.icaoHex);
      if (existing) {
        existing.setLngLat([lon, lat]);
        const el = existing.getElement();
        el.style.zIndex = isSelected ? "20" : "5";
        el.style.transform = `rotate(${heading}deg)`;
        el.innerHTML = buildPlaneSvg(isSelected, isDark);
        continue;
      }

      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute(
        "aria-label",
        `Select aircraft ${ac.callsign ?? ac.registration ?? ac.icaoHex}`
      );
      el.setAttribute("data-testid", `map-marker-${ac.icaoHex}`);
      el.style.background = "transparent";
      el.style.border = "none";
      el.style.padding = "0";
      el.style.cursor = "pointer";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.zIndex = isSelected ? "20" : "5";
      el.style.transform = `rotate(${heading}deg)`;
      el.innerHTML = buildPlaneSvg(isSelected, isDark);
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        onSelectRef.current(ac);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([lon, lat])
        .addTo(map);
      markersRef.current.set(ac.icaoHex, marker);
    }

    for (const [hex, marker] of markersRef.current.entries()) {
      if (!activeSet.has(hex)) {
        marker.remove();
        markersRef.current.delete(hex);
      }
    }
  }, [aircraft, selectedHex, selectedPosition]);

  // Center map & draw route arc when an aircraft is selected
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const updateRouteLayer = () => {
      if (!map.isStyleLoaded()) return;

      if (map.getLayer("world-route-line")) {
        map.removeLayer("world-route-line");
      }
      if (map.getSource("world-route")) {
        map.removeSource("world-route");
      }

      if (
        selectedHex &&
        selectedPosition &&
        origin?.lat != null &&
        origin?.lon != null &&
        destination?.lat != null &&
        destination?.lon != null
      ) {
        const isDark = document.documentElement.classList.contains("dark");
        map.addSource("world-route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: [
                [origin.lon, origin.lat],
                [selectedPosition.lon, selectedPosition.lat],
                [destination.lon, destination.lat],
              ],
            },
          },
        });
        map.addLayer({
          id: "world-route-line",
          type: "line",
          source: "world-route",
          paint: {
            "line-color": isDark ? "#34D399" : "#1D4ED8",
            "line-width": 2.2,
            "line-dasharray": [2, 2],
          },
        });
      }
    };

    if (selectedHex && selectedPosition) {
      map.flyTo({
        center: [selectedPosition.lon, selectedPosition.lat],
        zoom: 5.0,
        duration: 700,
      });
    } else if (!selectedHex) {
      map.flyTo({
        center: [35, 28],
        zoom: 2.1,
        duration: 600,
      });
    }

    if (map.isStyleLoaded()) {
      updateRouteLayer();
    } else {
      map.once("load", updateRouteLayer);
    }
  }, [selectedHex, selectedPosition, origin, destination]);

  return (
    <div className="relative w-full h-full min-h-[240px] bg-surface-container">
      <div
        ref={containerRef}
        className="w-full h-full"
        data-testid="world-radar-map"
      />

      {/* Map utility controls */}
      <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-1 bg-surface-container-lowest/95 backdrop-blur border border-surface-variant rounded-lg p-1 shadow-sm">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn()}
          aria-label="Zoom in"
          className="w-7 h-7 rounded flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut()}
          aria-label="Zoom out"
          className="w-7 h-7 rounded flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() =>
            mapRef.current?.flyTo({ center: [35, 28], zoom: 2.1, duration: 600 })
          }
          aria-label="Reset world view"
          className="w-7 h-7 rounded flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom-left live indicator pill */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-20 px-2.5 py-1 rounded-md bg-surface-container-lowest/90 backdrop-blur border border-surface-variant font-mono text-[10px] text-on-surface-variant inline-flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim animate-pulse" />
        <span>{aircraft.length} LIVE AIRCRAFT TRACKED</span>
      </div>
    </div>
  );
}

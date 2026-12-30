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

const HELICOPTER_TYPES = new Set([
  "H60", "UH60", "H64", "AH64", "H47", "CH47", "EC35", "EC45", "EC55",
  "EC75", "AS50", "AS55", "AS65", "B06", "B407", "B412", "B429", "R22",
  "R44", "R66", "S76", "S92", "A139", "AW39", "A109", "A169", "MI8", "MI17",
]);

const LIGHT_GA_TYPES = new Set([
  "C150", "C152", "C172", "C182", "C206", "C208", "C210", "PA18", "PA28",
  "PA32", "PA34", "PA44", "PA46", "SR20", "SR22", "DA20", "DA40", "DA42",
  "DA62", "BE36", "BE58", "M20P", "PC12", "TBM7", "TBM8", "TBM9", "RV7", "RV10",
]);

function buildPlaneSvg(
  isSelected: boolean,
  typeCode?: string | null
): string {
  const code = (typeCode ?? "").toUpperCase();
  const fill = isSelected ? "#F97316" : "#FACC15";
  const stroke = isSelected ? "#FFFFFF" : "#111827";
  const strokeW = isSelected ? "1.6" : "1.5";
  const shadow = isSelected
    ? "drop-shadow(0 0 6px rgba(249,115,22,0.75)) drop-shadow(0 1px 2px rgba(0,0,0,0.55))"
    : "drop-shadow(0 1px 2px rgba(0,0,0,0.45))";

  if (HELICOPTER_TYPES.has(code)) {
    const size = isSelected ? 24 : 20;
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="filter:${shadow}" aria-hidden="true">
      <line x1="3" y1="10" x2="21" y2="10" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>
      <line x1="12" y1="2" x2="12" y2="18" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>
      <path d="M12 4.5c1.8 0 3 1.7 3 4.2 0 2.1-.9 3.6-2 4.3V19l2 1.2v1.2l-3-.8-3 .8v-1.2L11 19v-6c-1.1-.7-2-2.2-2-4.3 0-2.5 1.2-4.2 3-4.2z" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}" stroke-linejoin="round"/>
    </svg>`;
  }

  if (LIGHT_GA_TYPES.has(code)) {
    const size = isSelected ? 22 : 18;
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="filter:${shadow}" aria-hidden="true">
      <path d="M12 2.2c.7 0 1.2 1.2 1.3 3.4l.1 3.4 8.2 1.1v1.8l-8.2.5-.2 5.4 3.1 1.6v1.3l-4.3-1-4.3 1v-1.3l3.1-1.6-.2-5.4-8.2-.5v-1.8l8.2-1.1.1-3.4c.1-2.2.6-3.4 1.3-3.4z" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}" stroke-linejoin="round"/>
    </svg>`;
  }

  // Minimalist FlightRadar24-style top-down jet silhouette (nose straight up = 0° North)
  const size = isSelected ? 26 : 22;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="filter:${shadow}" aria-hidden="true">
    <path d="M12 1.5c.8 0 1.4 1.4 1.5 3.8l.1 3.7 8.4 4.8v1.9l-8.3-2.5-.2 5.1 2.8 2v1.4L12 20.5l-4.3 1.2v-1.4l2.8-2-.2-5.1-8.3 2.5v-1.9L10.4 9l.1-3.7c.1-2.4.7-3.8 1.5-3.8z" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}" stroke-linejoin="round"/>
  </svg>`;
}

function applyMarkerAppearance(
  el: HTMLElement,
  isSelected: boolean,
  heading: number,
  typeCode?: string | null
) {
  el.style.zIndex = isSelected ? "30" : "5";
  el.style.borderRadius = "9999px";
  el.style.width = isSelected ? "34px" : "24px";
  el.style.height = isSelected ? "34px" : "24px";
  el.style.boxShadow = isSelected
    ? "0 0 0 2px #111827, 0 0 0 6px rgba(249, 115, 22, 0.28)"
    : "none";
  el.style.background = isSelected ? "rgba(249, 115, 22, 0.14)" : "transparent";

  let icon = el.querySelector<HTMLSpanElement>("[data-plane-icon]");
  if (!icon) {
    icon = document.createElement("span");
    icon.setAttribute("data-plane-icon", "true");
    icon.style.display = "inline-flex";
    icon.style.alignItems = "center";
    icon.style.justifyContent = "center";
    icon.style.transition = "transform 180ms ease-out";
    el.appendChild(icon);
  }
  icon.style.transform = `rotate(${heading}deg)`;
  const nextSvg = buildPlaneSvg(isSelected, typeCode);
  if (icon.dataset.svgKey !== `${isSelected}:${typeCode ?? ""}`) {
    icon.innerHTML = nextSvg;
    icon.dataset.svgKey = `${isSelected}:${typeCode ?? ""}`;
  }
}

export function WorldRadarMap({
  aircraft,
  selectedHex,
  selectedPosition,
  origin,
  destination,
  onSelectAircraft,
}: WorldRadarMapProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const onSelectRef = useRef(onSelectAircraft);
  const lastCenteredHexRef = useRef<string | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelectAircraft;
  }, [onSelectAircraft]);

  // Initialize MapLibre strictly once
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
      scrollZoom: true,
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

  // Lock desktop mouse-wheel scrolling strictly to the map (never scrolls outer page, even at min/max zoom)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
    };
    wrapper.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      wrapper.removeEventListener("wheel", handleWheel);
    };
  }, []);

  // Resize map smoothly when left/right panels expand or collapse (never resets zoom or center)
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
        applyMarkerAppearance(existing.getElement(), isSelected, heading, ac.type);
        continue;
      }

      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute(
        "aria-label",
        `Select aircraft ${ac.callsign ?? ac.registration ?? ac.icaoHex}`
      );
      el.setAttribute("data-testid", `map-marker-${ac.icaoHex}`);
      el.style.border = "none";
      el.style.padding = "0";
      el.style.cursor = "pointer";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      applyMarkerAppearance(el, isSelected, heading, ac.type);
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
      if (lastCenteredHexRef.current !== selectedHex) {
        lastCenteredHexRef.current = selectedHex;
        // Preserve the user's exact current zoom level — never zoom out or call fitBounds
        map.easeTo({
          center: [selectedPosition.lon, selectedPosition.lat],
          duration: 350,
        });
      }
    } else if (!selectedHex) {
      lastCenteredHexRef.current = null;
    }

    if (map.isStyleLoaded()) {
      updateRouteLayer();
    } else {
      map.once("load", updateRouteLayer);
    }
  }, [selectedHex, selectedPosition, origin, destination]);

  return (
    <div
      ref={wrapperRef}
      style={{ overscrollBehavior: "contain" }}
      className="relative w-full h-full min-h-[240px] bg-surface-container overscroll-contain"
    >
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

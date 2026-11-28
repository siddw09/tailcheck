"use client";

import { PlaneTakeoff, PlaneLanding, Clock, Gauge } from "lucide-react";
import type {
  LiveFlightInfo,
  LivePosition,
} from "@/lib/aviation/live-service";

interface LiveFlightCardProps {
  icaoHex: string;
  isLive: boolean;
  position: LivePosition | null;
  flight: LiveFlightInfo | null;
  className?: string;
}

function formatUtcTime(iso: string | null | undefined, tz?: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: tz || "UTC",
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16) + "Z";
  }
}

export function LiveFlightCard({
  icaoHex,
  isLive,
  position,
  flight,
  className = "lg:col-span-5",
}: LiveFlightCardProps) {
  const nowIso = new Date().toISOString();

  return (
    <section
      className={`${className} rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden flex flex-col justify-between`}
    >
      {/* Header */}
      <div className="px-4 py-2 bg-surface-container-low border-b border-surface-variant flex items-center justify-between">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          Live Flight Telemetry
        </span>
        {isLive ? (
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-on-tertiary-container">
            <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim animate-pulse" />
            AIRBORNE
          </span>
        ) : (
          <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-on-surface-variant">
            ON GROUND / STANDBY
          </span>
        )}
      </div>

      {isLive && position ? (
        <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-between">
          {/* Callsign & Route Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                  Active Callsign
                </div>
                <div className="font-mono text-xl font-semibold text-on-surface tabular-nums">
                  {flight?.callsign ?? icaoHex}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                  Current Time (UTC)
                </div>
                <div className="font-mono text-sm font-medium text-on-surface tabular-nums inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <span>{formatUtcTime(nowIso, "UTC")} UTC</span>
                </div>
              </div>
            </div>

            {flight?.origin && flight?.destination ? (
              <div className="p-3.5 rounded-lg bg-surface-container-low border border-surface-variant space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                      <PlaneTakeoff className="w-3 h-3" />
                      <span>DEP</span>
                    </div>
                    <div className="font-mono text-lg font-bold text-on-surface tabular-nums">
                      {flight.origin.iata ?? flight.origin.icao}
                    </div>
                    <div className="text-[11px] text-on-surface-variant truncate max-w-[115px]">
                      {flight.origin.city ?? flight.origin.name}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                      <span>ARR</span>
                      <PlaneLanding className="w-3 h-3" />
                    </div>
                    <div className="font-mono text-lg font-bold text-on-surface tabular-nums">
                      {flight.destination.iata ?? flight.destination.icao}
                    </div>
                    <div className="text-[11px] text-on-surface-variant truncate max-w-[115px]">
                      {flight.destination.city ?? flight.destination.name}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${flight.progressPct ?? 50}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant tabular-nums">
                    <span>
                      DEP {formatUtcTime(flight.departureUtc, flight.origin.timezone)}
                    </span>
                    <span className="font-semibold text-primary">
                      {flight.progressPct ?? "—"}%
                    </span>
                    <span>
                      ETA {formatUtcTime(flight.etaUtc, flight.destination.timezone)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-surface-container-low border border-surface-variant font-mono text-xs text-on-surface-variant">
                Route origin/destination unavailable for this callsign.
              </div>
            )}
          </div>

          {/* Monospace Telemetry Inset Grid */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-surface-variant">
            <div className="p-2.5 rounded-lg bg-surface-container-low border border-surface-variant">
              <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                Altitude
              </div>
              <div className="font-mono text-sm font-semibold text-on-surface tabular-nums">
                {position.altFt.toLocaleString()} ft
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-surface-container-low border border-surface-variant">
              <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                Ground Speed
              </div>
              <div className="font-mono text-sm font-semibold text-on-surface tabular-nums">
                {position.groundSpeedKts} kts
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-surface-container-low border border-surface-variant">
              <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                Heading / V/S
              </div>
              <div className="font-mono text-sm font-semibold text-on-surface tabular-nums">
                {position.trackDeg}° · {position.verticalRateFpm >= 0 ? "+" : ""}
                {position.verticalRateFpm} fpm
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-surface-container-low border border-surface-variant">
              <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                Squawk
              </div>
              <div className="font-mono text-sm font-semibold text-on-surface tabular-nums">
                {position.squawk ?? "—"}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 flex-1 flex flex-col items-center justify-center text-center gap-2">
          <Gauge className="w-6 h-6 text-on-surface-variant" />
          <p className="text-sm font-medium text-on-surface">
            No Live Flight In Progress
          </p>
          <p className="text-xs text-on-surface-variant max-w-xs">
            Live origin, destination, current time, and ETA appear automatically
            whenever <span className="font-mono">{icaoHex}</span> is airborne.
          </p>
        </div>
      )}
    </section>
  );
}

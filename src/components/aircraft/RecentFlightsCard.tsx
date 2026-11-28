import { History } from "lucide-react";
import type { IFlightHistoryLeg } from "@/lib/db/models/FlightHistoryCache";

interface RecentFlightsCardProps {
  flights: IFlightHistoryLeg[];
  className?: string;
}

function formatDateShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toISOString().slice(0, 10);
}

function formatDuration(minutes?: number): string {
  if (!minutes || minutes <= 0) return "Live / Active";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

export function RecentFlightsCard({
  flights,
  className = "lg:col-span-12",
}: RecentFlightsCardProps) {
  return (
    <section
      className={`${className} rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden flex flex-col`}
    >
      <div className="px-4 py-2 bg-surface-container-low border-b border-surface-variant flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <History className="w-3.5 h-3.5 text-secondary" />
          <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            Recent &amp; Last Recorded Flights
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant tabular-nums">
          {flights.length} {flights.length === 1 ? "ENTRY" : "ENTRIES"}
        </span>
      </div>

      {flights.length === 0 ? (
        <div className="px-5 py-6 text-center text-xs text-on-surface-variant">
          No recent flight legs cached yet for this airframe.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-variant bg-surface-container-low/50 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                <th className="py-2 px-4 font-medium">Date (UTC)</th>
                <th className="py-2 px-4 font-medium">Callsign</th>
                <th className="py-2 px-4 font-medium">Route</th>
                <th className="py-2 px-4 font-medium text-right">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant text-xs">
              {flights.map((leg, index) => (
                <tr
                  key={`${leg.callsign}-${leg.departureUtc}-${index}`}
                  className="hover:bg-surface-container-low/60 transition-colors"
                >
                  <td className="py-2 px-4 font-mono text-on-surface-variant tabular-nums">
                    {formatDateShort(leg.departureUtc)}
                  </td>
                  <td className="py-2 px-4 font-mono font-semibold text-on-surface tabular-nums">
                    {leg.callsign}
                  </td>
                  <td className="py-2 px-4 font-mono text-on-surface tabular-nums">
                    <span>{leg.originIata ?? leg.originIcao}</span>
                    <span className="mx-1.5 text-primary">→</span>
                    <span>{leg.destinationIata ?? leg.destinationIcao}</span>
                  </td>
                  <td className="py-2 px-4 font-mono text-right text-on-surface-variant tabular-nums">
                    {formatDuration(leg.durationMinutes)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="px-4 py-2 mt-auto border-t border-surface-variant bg-surface-container-low/40 flex items-center justify-between font-mono text-[10px] text-on-surface-variant">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim" />
          <span>MLAT / DUAL 1090MHZ NETWORK</span>
        </div>
        <span className="text-secondary font-semibold">LIVE ADS-B FEED</span>
      </div>
    </section>
  );
}

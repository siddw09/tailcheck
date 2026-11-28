import { ShieldAlert } from "lucide-react";
import type { AircraftDto } from "@/lib/aviation/lookup-service";

interface MilitaryFallbackCardProps {
  aircraft: AircraftDto;
}

export function MilitaryFallbackCard({ aircraft }: MilitaryFallbackCardProps) {
  return (
    <section className="lg:col-span-12 rounded-xl bg-mil-bg/50 border border-mil-border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-mil-bg border border-mil-border flex items-center justify-center text-mil-ink shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-on-surface">
            Military / Unlisted Airframe Block Match
          </h2>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Civil registries returned no individual airframe record for{" "}
            <span className="font-mono font-semibold text-on-surface">
              {aircraft.icaoHex}
            </span>
            . Matched via offline ICAO24 allocation block:{" "}
            <strong className="text-on-surface">
              {aircraft.operator ?? aircraft.country ?? "Unknown Block"}
            </strong>
            {aircraft.country ? ` (${aircraft.country})` : ""}.
          </p>
        </div>
      </div>

      <span className="self-start sm:self-center font-mono text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded bg-mil-bg border border-mil-border text-mil-ink shrink-0">
        ICAO PREFIX FALLBACK
      </span>
    </section>
  );
}

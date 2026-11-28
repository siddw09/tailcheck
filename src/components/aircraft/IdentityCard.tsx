import { ShieldAlert, Plane, Building2, Globe } from "lucide-react";
import type { AircraftDto } from "@/lib/aviation/lookup-service";

interface IdentityCardProps {
  aircraft: AircraftDto;
  sourceLabel: string;
}

export function IdentityCard({ aircraft, sourceLabel }: IdentityCardProps) {
  const primaryId = aircraft.registration ?? aircraft.icaoHex ?? "UNKNOWN";
  const secondaryId =
    aircraft.registration && aircraft.icaoHex
      ? `HEX ${aircraft.icaoHex}`
      : null;

  return (
    <section className="lg:col-span-7 rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden flex flex-col justify-between">
      {/* Header */}
      <div className="px-4 py-2.5 bg-surface-container-low border-b border-surface-variant flex items-center justify-between">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          Airframe Identity &amp; Operator
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
          SRC: {sourceLabel}
        </span>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-mono text-3xl sm:text-[32px] leading-9 font-semibold uppercase tracking-tight text-on-surface tabular-nums">
              {primaryId}
            </h1>
            {secondaryId && (
              <p className="mt-1 font-mono text-xs font-medium text-on-surface-variant uppercase tabular-nums">
                {secondaryId}
              </p>
            )}
          </div>

          {aircraft.isMilitary ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-mil-bg border border-mil-border text-mil-ink font-mono text-[11px] font-semibold uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5" />
              Military / State
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container border border-surface-variant text-primary font-mono text-[11px] font-semibold uppercase tracking-wider">
              <Plane className="w-3.5 h-3.5" />
              Civil Registry
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-surface-variant">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              <Building2 className="w-3.5 h-3.5" />
              <span>Operator / Air Force</span>
            </div>
            <p className="text-[15px] font-medium text-on-surface">
              {aircraft.operator ?? "Unlisted Operator"}
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              <Globe className="w-3.5 h-3.5" />
              <span>Country of Registry</span>
            </div>
            <p className="text-[15px] font-medium text-on-surface">
              {aircraft.country
                ? `${aircraft.country}${aircraft.countryCode ? ` (${aircraft.countryCode})` : ""}`
                : "Unknown"}
            </p>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              Manufacturer &amp; Model
            </div>
            <p className="text-[15px] font-medium text-on-surface">
              {[aircraft.manufacturer, aircraft.model]
                .filter(Boolean)
                .join(" ") || "Unlisted Airframe Type"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

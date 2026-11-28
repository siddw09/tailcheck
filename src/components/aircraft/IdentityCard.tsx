import Image from "next/image";
import { ShieldAlert, Plane, Building2, Globe, Calendar } from "lucide-react";
import type { AircraftDto } from "@/lib/aviation/lookup-service";

interface IdentityCardProps {
  aircraft: AircraftDto;
  sourceLabel: string;
  yearBuilt?: number | null;
  airframeAgeYears?: number | null;
  tailLogoUrl?: string | null;
  isLive?: boolean;
  className?: string;
  compact?: boolean;
}

export function IdentityCard({
  aircraft,
  sourceLabel,
  yearBuilt,
  airframeAgeYears,
  tailLogoUrl,
  isLive,
  className = "lg:col-span-7",
  compact = false,
}: IdentityCardProps) {
  const primaryId = aircraft.registration ?? aircraft.icaoHex ?? "UNKNOWN";
  const secondaryId =
    aircraft.registration && aircraft.icaoHex
      ? `HEX ${aircraft.icaoHex}`
      : null;

  return (
    <section
      className={`${className} rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden flex flex-col justify-between`}
    >
      {/* Header */}
      <div className="px-4 py-2 bg-surface-container-low border-b border-surface-variant flex items-center justify-between">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          Airframe Identity &amp; Operator
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
          SRC: {sourceLabel}
        </span>
      </div>

      {/* Body */}
      <div className={compact ? "p-4 space-y-3.5" : "p-5 sm:p-6 space-y-5"}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1
              className={
                compact
                  ? "font-mono text-2xl leading-8 font-bold uppercase tracking-tight text-on-surface tabular-nums"
                  : "font-mono text-3xl sm:text-[32px] leading-9 font-semibold uppercase tracking-tight text-on-surface tabular-nums"
              }
            >
              {primaryId}
            </h1>
            {secondaryId && (
              <p className="mt-1 font-mono text-xs font-medium text-on-surface-variant uppercase tabular-nums">
                {secondaryId}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {typeof isLive === "boolean" && (
              <span
                className={
                  isLive
                    ? "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container-low border border-surface-variant text-on-tertiary-container font-mono text-[11px] font-semibold uppercase tracking-wider"
                    : "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container-low border border-surface-variant text-on-surface-variant font-mono text-[11px] font-medium uppercase tracking-wider"
                }
              >
                <span
                  className={
                    isLive
                      ? "w-2 h-2 rounded-full bg-tertiary-fixed-dim animate-pulse"
                      : "w-2 h-2 rounded-full bg-outline-variant"
                  }
                />
                {isLive ? "Live ADS-B" : "On Ground"}
              </span>
            )}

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
        </div>

        <div
          className={
            compact
              ? "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-surface-variant"
              : "grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-surface-variant"
          }
        >
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              <Building2 className="w-3.5 h-3.5" />
              <span>Operator / Air Force</span>
            </div>
            <div className="flex items-center gap-2.5">
              {tailLogoUrl && (
                <div className="w-8 h-8 rounded-md bg-surface-container-low border border-surface-variant flex items-center justify-center overflow-hidden shrink-0">
                  <Image
                    src={tailLogoUrl}
                    alt={`${aircraft.operator ?? "Airline"} tail logo`}
                    width={24}
                    height={24}
                    className="object-contain"
                  />
                </div>
              )}
              <p className="text-[14px] font-medium text-on-surface">
                {aircraft.operator ?? "Unlisted Operator"}
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              <Globe className="w-3.5 h-3.5" />
              <span>Country of Registry</span>
            </div>
            <p className="text-[14px] font-medium text-on-surface">
              {aircraft.country
                ? `${aircraft.country}${aircraft.countryCode ? ` (${aircraft.countryCode})` : ""}`
                : "Unknown"}
            </p>
          </div>

          <div className="space-y-1 sm:col-span-2 flex flex-wrap items-end justify-between gap-2.5 bg-surface-container-low p-2.5 rounded-lg border border-surface-variant">
            <div className="space-y-0.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                Manufacturer &amp; Model
              </div>
              <p className="text-sm font-medium text-on-surface">
                {[aircraft.manufacturer, aircraft.model]
                  .filter(Boolean)
                  .join(" ") || "Unlisted Airframe Type"}
              </p>
            </div>

            {yearBuilt != null && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container-lowest border border-surface-variant font-mono text-[11px] text-on-surface-variant tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span>
                  Built {yearBuilt}
                  {airframeAgeYears != null ? ` · ${airframeAgeYears} yrs` : ""}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

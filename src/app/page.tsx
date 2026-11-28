import Image from "next/image";
import Link from "next/link";
import { Box, Database, Globe, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SearchBar } from "@/components/aircraft/SearchBar";
import { RecentLookups } from "@/components/aircraft/RecentLookups";

const SAMPLE_LOOKUPS = [
  {
    query: "VT-JRA",
    label: "Air India · A350",
    dotColor: "bg-surface-tint",
  },
  {
    query: "G-EZBZ",
    label: "Commercial · A319",
    dotColor: "bg-on-tertiary-container",
  },
  {
    query: "AE01CE",
    label: "USAF · KC-135R",
    dotColor: "bg-tertiary-fixed-dim",
  },
  {
    query: "40621D",
    label: "Wide-body · B77W",
    dotColor: "bg-secondary-container",
  },
] as const;

export default function HomePage() {
  return (
    <AppShell>
      <main className="w-full lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden flex items-center bg-background">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-4">
          <div className="grid grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* LEFT COLUMN: TECHNICAL AIRFRAME SPEC & BLUEPRINT CARD */}
            <div className="col-span-12 lg:col-span-6 flex flex-col justify-center">
              <div className="relative w-full rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden flex flex-col group">
                {/* Tactical Card Header */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-surface-container-low border-b border-surface-variant">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary-container" />
                    <span className="font-mono text-[10px] font-medium text-on-surface-variant uppercase tracking-wider">
                      AIRFRAME VIEWPORT · ORTHO_PROJ v4.1
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[10px] text-on-surface-variant">
                    <span>FOV: 38.5°</span>
                    <span className="opacity-40">/</span>
                    <span className="text-primary font-medium">
                      GRID: ACTIVE 0.25M
                    </span>
                  </div>
                </div>

                {/* Main Blueprint Showcase Container */}
                <div className="relative w-full aspect-[4/3] bg-surface-container-lowest flex items-center justify-center overflow-hidden">
                  {/* Engineering Dot-Matrix Grid */}
                  <div
                    className="absolute inset-0 opacity-[0.08] pointer-events-none"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle, currentColor 1px, transparent 1px)",
                      backgroundSize: "16px 16px",
                    }}
                  />
                  {/* Axis Hairlines */}
                  <div className="absolute inset-x-8 top-1/2 h-[1px] bg-surface-variant opacity-60 pointer-events-none" />
                  <div className="absolute inset-y-8 left-1/2 w-[1px] bg-surface-variant opacity-60 pointer-events-none" />

                  {/* Top-Right Reticle */}
                  <div className="absolute top-3 right-3 flex items-center gap-1 font-mono text-[10px] text-on-surface-variant/80">
                    <span>LAT</span>
                    <span className="text-on-surface font-semibold">
                      51.4700°N
                    </span>
                  </div>

                  {/* Hero Air India A350-900 Render */}
                  <Image
                    src="/images/hero-a350-air-india.png"
                    alt="Air India Airbus A350-900 isometric technical render"
                    width={1200}
                    height={896}
                    priority
                    className="w-full h-full object-contain p-3 transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  />

                  {/* Top-Left Telemetry Overlay */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container-lowest/90 backdrop-blur-md border border-surface-variant">
                    <Box className="w-3.5 h-3.5 text-primary" />
                    <span className="font-mono text-[10px] uppercase text-on-surface tracking-wider">
                      REF:{" "}
                      <span className="font-semibold text-primary">
                        #A350-900
                      </span>{" "}
                      · VT-JRA
                    </span>
                  </div>

                  {/* Bottom-Left ICAO Pill */}
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-surface-container-lowest/90 backdrop-blur-md border border-surface-variant flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary-container animate-pulse" />
                    <div className="font-mono text-[10px] text-on-surface">
                      ICAO:{" "}
                      <span className="font-semibold text-primary">8004A1</span>
                      <span className="text-on-surface-variant mx-1">·</span>
                      <span className="text-on-surface-variant">
                        LON: 0.4543°W
                      </span>
                    </div>
                  </div>

                  {/* Bottom-Right Cruise Status Pill */}
                  <div className="hidden sm:flex absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-surface-container-lowest/90 backdrop-blur-md border border-surface-variant items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container" />
                    <div className="font-mono text-[10px] text-on-surface tracking-wider">
                      <span className="font-semibold text-on-tertiary-container">
                        CRUISE
                      </span>
                      <span className="text-on-surface-variant mx-1">·</span>
                      FL360 <span className="text-on-surface-variant">/</span>{" "}
                      482 KTS
                    </div>
                  </div>
                </div>

                {/* Bottom Telemetry Footer */}
                <div className="grid grid-cols-3 divide-x divide-surface-variant bg-surface-container-low/70 border-t border-surface-variant py-2.5 px-3">
                  <div className="flex flex-col px-2">
                    <span className="font-mono text-[10px] text-on-surface-variant uppercase">
                      WINGSPAN
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-on-surface tabular-nums">
                      64.75 M
                    </span>
                  </div>
                  <div className="flex flex-col px-2">
                    <span className="font-mono text-[10px] text-on-surface-variant uppercase">
                      MTOW
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-on-surface tabular-nums">
                      280,000 KG
                    </span>
                  </div>
                  <div className="flex flex-col px-2">
                    <span className="font-mono text-[10px] text-on-surface-variant uppercase">
                      SQUAWK
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-secondary tabular-nums">
                      7700 (NONE)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: SEARCH, INTEL DECODER, INSTANT LOOKUP */}
            <div className="col-span-12 lg:col-span-6 flex flex-col justify-center space-y-5 lg:px-4 min-w-0">
              {/* System Eyebrow Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high max-w-full w-fit">
                <span className="w-2 h-2 rounded-full bg-primary-container shrink-0" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant font-semibold truncate">
                  GLOBAL AIRFRAME REGISTRY · COMMERCIAL · MILITARY · CARGO
                </span>
              </div>

              {/* Headline & Subtitle */}
              <div className="space-y-2">
                <h1 className="text-3xl sm:text-[36px] font-semibold text-on-surface tracking-[-0.03em] leading-[1.12]">
                  Search, decode, and compare every aircraft.
                </h1>
                <p className="text-[15px] leading-[22px] text-on-surface-variant max-w-xl">
                  An open-access workspace for avgeeks and spotters to inspect
                  any airframe by registration or ICAO24 hex code, with
                  attributed photography and military block fallback.
                </p>
              </div>

              {/* Search Bar */}
              <div className="space-y-2">
                <SearchBar />
                <div className="flex items-center justify-between px-1">
                  <span className="font-mono text-[10px] text-on-surface-variant/80 uppercase">
                    SYNTAX: [A-Z0-9-]&#123;2,12&#125; · HEX BASE-16 DETECT
                    ENABLED
                  </span>
                </div>
              </div>

              {/* Sample Lookups */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant font-medium">
                  <Zap className="w-3.5 h-3.5" />
                  <span>POPULAR LIVE LOOKUPS</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SAMPLE_LOOKUPS.map((item) => (
                    <Link
                      key={item.query}
                      href={`/aircraft/${encodeURIComponent(item.query)}`}
                      className="text-left px-3 py-2 rounded-lg border border-surface-variant bg-surface-container-low hover:bg-surface-container-lowest hover:border-primary transition-all duration-150 flex flex-col gap-0.5 group"
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${item.dotColor}`}
                        />
                        <span className="font-mono text-[11px] font-semibold text-on-surface group-hover:text-primary">
                          {item.query}
                        </span>
                      </div>
                      <span className="text-[12px] text-on-surface-variant truncate">
                        {item.label}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Client-side Recent Lookups (localStorage) */}
              <RecentLookups />

              {/* Bottom Telemetry Ticker */}
              <div className="pt-3 border-t border-surface-variant flex flex-wrap items-center justify-between gap-2 text-on-surface-variant">
                <div className="flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-primary" />
                  <span className="font-mono text-[10px] tracking-wide">
                    <strong className="text-on-surface font-semibold">
                      58,420
                    </strong>{" "}
                    ACTIVE TAILS
                  </span>
                </div>
                <div className="h-3 w-[1px] bg-surface-variant hidden sm:block" />
                <div className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-secondary" />
                  <span className="font-mono text-[10px] tracking-wide">
                    <strong className="text-on-surface font-semibold">
                      194
                    </strong>{" "}
                    ICAO NATIONS
                  </span>
                </div>
                <div className="h-3 w-[1px] bg-surface-variant hidden sm:block" />
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container animate-ping" />
                  <span className="font-mono text-[10px] tracking-wide font-medium text-on-tertiary-container">
                    LIVE 1090MHZ FEED
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </AppShell>
  );
}

"use client";

import Link from "next/link";
import { ArrowDown, ChevronDown, Compass, Box } from "lucide-react";
import { RotatingGlobeLoader } from "./RotatingGlobeLoader";

export function LandingHero() {
  const scrollToRadar = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById("live-radar");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      aria-label="Tailcheck.io hero"
      className="relative min-h-[calc(100dvh-56px)] w-full flex flex-col justify-between overflow-x-hidden bg-background"
    >
      {/* Subtle aero coordinate dot backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(var(--color-outline-variant) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Soft ambient radial highlight behind globe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-primary-fixed/45 dark:bg-primary-fixed/20 blur-3xl"
      />

      <div className="relative z-10 flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
        {/* Left / Visual Side: Rotating 3D Earth Globe */}
        <div className="lg:col-span-6 w-full h-[300px] sm:h-[400px] lg:h-[520px] flex items-center justify-center">
          <RotatingGlobeLoader />
        </div>

        {/* Right / Copy Side: Punchy Headline & Scroll CTA */}
        <div className="lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left space-y-5 sm:space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest border border-surface-variant font-mono text-[9.5px] sm:text-[11px] font-semibold uppercase tracking-wide sm:tracking-wider text-primary shadow-xs whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim animate-pulse shrink-0" />
            <span>Open-Access Hub · Live ADS-B · 3D Liveries</span>
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-on-surface leading-[1.06]">
            Every sky. Every tail.{" "}
            <span className="text-primary">Decoded live.</span>
          </h1>

          <p className="text-sm sm:text-base text-on-surface-variant max-w-xl leading-relaxed">
            Scroll down to explore real-time global traffic on an interactive
            world radar, look up any registration or ICAO24 hex, compare 195+
            aircraft, and inspect 3D airline liveries.
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
            <a
              href="#live-radar"
              onClick={scrollToRadar}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-semibold shadow-sm transition-colors"
            >
              <span>Explore Live Radar</span>
              <ArrowDown className="w-4 h-4" />
            </a>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-surface-variant text-on-surface text-sm font-medium transition-colors"
            >
              <Compass className="w-4 h-4 text-primary" />
              <span>Catalog</span>
            </Link>
            <Link
              href="/3d"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-surface-variant text-on-surface text-sm font-medium transition-colors"
            >
              <Box className="w-4 h-4 text-primary" />
              <span>3D Liveries</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle animated scroll indicator at bottom of hero */}
      <div className="relative z-10 pb-4 flex justify-center">
        <a
          href="#live-radar"
          onClick={scrollToRadar}
          aria-label="Scroll down to Live World Radar"
          className="inline-flex flex-col items-center gap-1 text-on-surface-variant hover:text-primary transition-colors font-mono text-[10px] uppercase tracking-widest"
        >
          <span>Scroll to Radar</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </a>
      </div>
    </section>
  );
}

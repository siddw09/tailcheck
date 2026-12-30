"use client";

import Link from "next/link";
import { ArrowDown, ChevronDown } from "lucide-react";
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
      className="relative min-h-[calc(100dvh-56px)] w-full flex flex-col justify-between overflow-x-hidden bg-white dark:bg-[#0D1117]"
    >
      <div className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
        {/* Left / Visual Side: Realistic 3D Earth Globe */}
        <div className="lg:col-span-6 w-full h-[320px] sm:h-[420px] lg:h-[540px] flex items-center justify-center">
          <RotatingGlobeLoader />
        </div>

        {/* Right / Copy Side: Clean, Punchy Headline & Primary CTA */}
        <div className="lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left space-y-5">
          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC] leading-[1.08]">
            Every sky. Every tail. Decoded live.
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-[#94A3B8] max-w-lg leading-relaxed">
            Track global ADS-B traffic, look up any registration or ICAO24 hex,
            compare 195+ aircraft, and inspect 3D liveries — no login required.
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
            <a
              href="#live-radar"
              onClick={scrollToRadar}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white dark:bg-white dark:hover:bg-slate-200 dark:text-[#0D1117] text-sm font-semibold transition-colors"
            >
              <span>Explore Live Radar</span>
              <ArrowDown className="w-4 h-4" />
            </a>
            <Link
              href="/catalog"
              className="inline-flex items-center min-h-[44px] px-4 py-2.5 rounded-lg border border-[#E2E8F0] dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-[#F8FAFC] text-sm font-medium transition-colors"
            >
              Aircraft Catalog
            </Link>
            <Link
              href="/3d"
              className="inline-flex items-center min-h-[44px] px-4 py-2.5 rounded-lg border border-[#E2E8F0] dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-[#F8FAFC] text-sm font-medium transition-colors"
            >
              3D Liveries
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Cue */}
      <div className="pb-5 flex justify-center">
        <a
          href="#live-radar"
          onClick={scrollToRadar}
          aria-label="Scroll down to Live World Radar"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <span>Live World Radar</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </a>
      </div>
    </section>
  );
}

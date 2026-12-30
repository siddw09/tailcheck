"use client";

import dynamic from "next/dynamic";

const DynamicRotatingGlobe = dynamic(
  () => import("./RotatingGlobeHero").then((mod) => mod.RotatingGlobeHero),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-56 h-56 sm:w-72 sm:h-72 rounded-full border border-surface-variant bg-surface-container-low/60 animate-pulse" />
      </div>
    ),
  }
);

export function RotatingGlobeLoader() {
  return <DynamicRotatingGlobe />;
}

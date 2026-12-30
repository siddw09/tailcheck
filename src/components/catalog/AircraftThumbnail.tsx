"use client";

import { useState } from "react";
import { Plane } from "lucide-react";
import type { AircraftCategory } from "@/lib/db/models/AircraftModel";

interface AircraftThumbnailProps {
  src?: string;
  alt: string;
  category: AircraftCategory;
  className?: string;
}

function CategorySilhouette({ category }: { category: AircraftCategory }) {
  if (category === "helicopter") {
    return (
      <svg
        viewBox="0 0 120 48"
        className="w-24 h-10 text-on-surface-variant/45"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M18 12h76" strokeLinecap="round" />
        <path d="M56 12v8" />
        <path d="M40 20h28c8 0 16 4 20 10H36l-18-6-6-8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M42 30v6m22-6v6m-28 0h34" strokeLinecap="round" />
      </svg>
    );
  }

  if (category === "fighter") {
    return (
      <svg
        viewBox="0 0 120 48"
        className="w-24 h-10 text-on-surface-variant/45"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M10 28h28l18-10 38 6 16 4-16 4H46l-16 6-12-2 6-8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M24 28l-6-10h10l8 10" strokeLinejoin="round" />
      </svg>
    );
  }

  return <Plane className="w-7 h-7 text-on-surface-variant/40" aria-hidden="true" />;
}

export function AircraftThumbnail({
  src,
  alt,
  category,
  className = "aspect-[16/9] w-full",
}: AircraftThumbnailProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} rounded-lg bg-surface-container-low border border-surface-variant flex items-center justify-center overflow-hidden`}
      >
        <CategorySilhouette category={category} />
      </div>
    );
  }

  return (
    <div
      className={`${className} rounded-lg bg-surface-container-low border border-surface-variant overflow-hidden`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

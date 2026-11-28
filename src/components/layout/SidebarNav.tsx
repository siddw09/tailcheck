"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crosshair, Radar, ArrowLeftRight, Box } from "lucide-react";

export function SidebarNav() {
  const pathname = usePathname();
  const isLiveRoute = pathname.startsWith("/live");
  const isCatalogRoute =
    pathname.startsWith("/catalog") || pathname.startsWith("/compare");
  const is3DRoute = pathname.startsWith("/3d");
  const isLookupRoute = !isLiveRoute && !isCatalogRoute && !is3DRoute;

  return (
    <nav className="flex flex-col gap-1" aria-label="Primary features">
      <Link
        href="/"
        aria-current={isLookupRoute ? "page" : undefined}
        className={
          isLookupRoute
            ? "flex items-center justify-between px-3 py-2 rounded-lg bg-surface-container text-primary font-semibold border-l-[3px] border-primary transition-colors"
            : "flex items-center justify-between px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
        }
      >
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 shrink-0" />
          <span className="text-[13px]">Tail &amp; Hex Lookup</span>
        </div>
      </Link>

      <Link
        href="/live"
        aria-current={isLiveRoute ? "page" : undefined}
        className={
          isLiveRoute
            ? "flex items-center justify-between px-3 py-2 rounded-lg bg-surface-container text-primary font-semibold border-l-[3px] border-primary transition-colors"
            : "flex items-center justify-between px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
        }
      >
        <div className="flex items-center gap-2">
          <Radar className="w-4 h-4 shrink-0" />
          <span className="text-[13px]">Live Radar Tracker</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim animate-pulse" />
          <span className="font-mono text-[10px] font-medium uppercase px-1.5 py-0.5 rounded bg-surface-container-low text-on-tertiary-container">
            LIVE
          </span>
        </div>
      </Link>

      <Link
        href="/catalog"
        aria-current={isCatalogRoute ? "page" : undefined}
        className={
          isCatalogRoute
            ? "flex items-center justify-between px-3 py-2 rounded-lg bg-surface-container text-primary font-semibold border-l-[3px] border-primary transition-colors"
            : "flex items-center justify-between px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
        }
      >
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="w-4 h-4 shrink-0" />
          <span className="text-[13px]">Search &amp; Compare</span>
        </div>
      </Link>

      <Link
        href="/3d"
        aria-current={is3DRoute ? "page" : undefined}
        className={
          is3DRoute
            ? "flex items-center justify-between px-3 py-2 rounded-lg bg-surface-container text-primary font-semibold border-l-[3px] border-primary transition-colors"
            : "flex items-center justify-between px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
        }
      >
        <div className="flex items-center gap-2">
          <Box className="w-4 h-4 shrink-0" />
          <span className="text-[13px]">3D Livery Viewer</span>
        </div>
        <span className="font-mono text-[10px] font-medium uppercase px-1.5 py-0.5 rounded bg-surface-container-low text-secondary">
          3D
        </span>
      </Link>
    </nav>
  );
}

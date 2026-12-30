"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import {
  ComingSoonModal,
  type ComingSoonFeature,
} from "./ComingSoonModal";

const ACTIVE_LINKS = [
  {
    href: "/",
    label: "Live Radar & Lookup",
    match: (p: string) =>
      p === "/" || p.startsWith("/aircraft") || p.startsWith("/live"),
  },
  {
    href: "/catalog",
    label: "Search & Compare",
    match: (p: string) => p.startsWith("/catalog") || p.startsWith("/compare"),
  },
  {
    href: "/3d",
    label: "3D Liveries",
    match: (p: string) => p.startsWith("/3d"),
  },
];

const COMING_SOON_TABS: ComingSoonFeature[] = [
  {
    id: "airport-feed",
    label: "Airport Feed",
    description:
      "Live departures, arrivals, runway status, and METAR/TAF weather feeds for global airports are coming soon.",
  },
  {
    id: "wikipedia",
    label: "Wikipedia",
    description:
      "Curated aviation history, aircraft program timelines, and operator encyclopedia articles right inside Tailcheck are coming soon.",
  },
  {
    id: "engines-feed",
    label: "Engines Feed",
    description:
      "Turbofan, turboprop, and military powerplant specs with thrust ratings and airframe pairings are coming soon.",
  },
];

export function TopNav() {
  const pathname = usePathname();
  const [activeModal, setActiveModal] = useState<ComingSoonFeature | null>(
    null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Desktop Center Navigation */}
      <nav
        className="hidden lg:flex items-center gap-1"
        aria-label="Primary navigation"
      >
        {ACTIVE_LINKS.map((item) => {
          const isActive = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "px-3 py-1.5 rounded-lg bg-surface-container text-primary text-[13px] font-semibold transition-colors whitespace-nowrap"
                  : "px-3 py-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface text-[13px] font-medium transition-colors whitespace-nowrap"
              }
            >
              {item.label}
            </Link>
          );
        })}

        <span
          aria-hidden="true"
          className="h-4 w-px bg-surface-variant mx-1.5"
        />

        {COMING_SOON_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveModal(tab)}
            className="px-2.5 py-1.5 rounded-lg text-on-surface-variant/85 hover:bg-surface-container-low hover:text-on-surface text-[13px] font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span>{tab.label}</span>
            <span className="font-mono text-[9px] uppercase tracking-wider px-1 py-0.5 rounded bg-surface-container-low border border-surface-variant text-on-surface-variant">
              Soon
            </span>
          </button>
        ))}
      </nav>

      {/* Mobile Navigation Toggle */}
      <div className="flex lg:hidden items-center">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-surface-variant bg-surface-container-lowest hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X className="w-4 h-4" />
          ) : (
            <Menu className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed top-14 left-0 right-0 z-50 bg-surface-container-lowest border-b border-surface-variant shadow-lg p-3 space-y-1">
          {ACTIVE_LINKS.map((item) => {
            const isActive = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "block px-3 py-2 rounded-lg bg-surface-container text-primary text-sm font-semibold"
                    : "block px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface text-sm font-medium"
                }
              >
                {item.label}
              </Link>
            );
          })}

          <div className="my-2 border-t border-surface-variant" />

          {COMING_SOON_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveModal(tab);
              }}
              className="w-full px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface text-sm font-medium flex items-center justify-between cursor-pointer"
            >
              <span>{tab.label}</span>
              <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-surface-container-low border border-surface-variant">
                Coming Soon
              </span>
            </button>
          ))}
        </div>
      )}

      <ComingSoonModal
        feature={activeModal}
        onClose={() => setActiveModal(null)}
      />
    </>
  );
}

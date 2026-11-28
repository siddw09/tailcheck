import Link from "next/link";
import {
  Crosshair,
  Radar,
  ArrowLeftRight,
  Box,
  LockOpen,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background text-on-surface">
      {/* Top Navbar (56px / h-14) */}
      <header className="fixed top-0 left-0 w-full z-50 h-14 bg-surface-container-lowest border-b border-surface-variant">
        <div className="h-14 w-full px-4 md:px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-white">
              {/* Geometric aircraft logo */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
              </svg>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-semibold tracking-tight text-on-surface group-hover:text-primary transition-colors">
                Tailcheck.io
              </span>
              <span className="font-mono text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">
                BETA
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low border border-surface-variant">
              <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim animate-pulse" />
              <span className="font-mono text-[11px] font-medium tracking-wider uppercase text-on-surface-variant">
                FEED ACTIVE · ADS-B / OPEN ACCESS
              </span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Left Vertical Modular Feature Bar */}
      <aside className="fixed left-0 top-14 h-[calc(100vh-3.5rem)] w-60 bg-surface-container-lowest border-r border-surface-variant z-40 hidden md:flex flex-col justify-between p-2">
        <nav className="flex flex-col gap-1" aria-label="Primary features">
          <Link
            href="/"
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-container-high text-primary font-semibold border-l-[3px] border-primary transition-colors"
          >
            <div className="flex items-center gap-2">
              <Crosshair className="w-4 h-4 shrink-0" />
              <span className="text-[13px]">Tail &amp; Hex Lookup</span>
            </div>
          </Link>

          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Planned for v2"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-on-surface-variant/65 cursor-not-allowed opacity-75 text-left"
          >
            <div className="flex items-center gap-2">
              <Radar className="w-4 h-4 shrink-0" />
              <span className="text-[13px]">Live Radar Tracker</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim" />
              <span className="font-mono text-[10px] font-medium uppercase px-1.5 py-0.5 rounded bg-surface-container-low text-on-surface-variant">
                v2
              </span>
            </div>
          </button>

          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Planned for v3"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-on-surface-variant/65 cursor-not-allowed opacity-75 text-left"
          >
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 shrink-0" />
              <span className="text-[13px]">Search &amp; Compare</span>
            </div>
            <span className="font-mono text-[10px] font-medium uppercase px-1.5 py-0.5 rounded bg-surface-container-low text-on-surface-variant">
              v3
            </span>
          </button>

          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Planned for v4"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-on-surface-variant/65 cursor-not-allowed opacity-75 text-left"
          >
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 shrink-0" />
              <span className="text-[13px]">3D Livery Viewer</span>
            </div>
            <span className="font-mono text-[10px] font-medium uppercase px-1.5 py-0.5 rounded bg-surface-container-low text-on-surface-variant">
              v4
            </span>
          </button>
        </nav>

        <div className="px-2.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-variant flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-on-surface-variant">
            <LockOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider">
              OPEN ACCESS · NO LOGIN
            </span>
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant">
            <span>ADS-B LINK</span>
            <span className="text-on-tertiary-container font-semibold">
              CONNECTED
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Offset */}
      <div className="md:pl-60 pt-14 min-h-screen">{children}</div>
    </div>
  );
}

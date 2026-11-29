import Link from "next/link";
import { LockOpen } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { SidebarNav } from "./SidebarNav";
import { AppLogo } from "@/components/ui/AppLogo";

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
            <AppLogo />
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
        <SidebarNav />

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

import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";
import { TopNav } from "./TopNav";
import { Footer } from "./Footer";
import { AppLogo } from "@/components/ui/AppLogo";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background text-on-surface">
      {/* Fixed Horizontal Top Navbar (56px / h-14) */}
      <header className="fixed top-0 left-0 w-full z-50 h-14 bg-white dark:bg-surface-container-lowest border-b border-surface-variant">
        <div className="h-14 w-full max-w-[1600px] mx-auto px-3 sm:px-4 md:px-6 flex items-center justify-between gap-2 md:gap-3">
          {/* Left: Logo + Wordmark */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <AppLogo />
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-semibold tracking-tight text-on-surface group-hover:text-primary transition-colors">
                Tailcheck.io
              </span>
              <span className="hidden sm:inline-block md:hidden lg:inline-block font-mono text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">
                BETA
              </span>
            </div>
          </Link>

          {/* Center (Desktop) + Right Actions (Mobile: ThemeToggle then Hamburger) */}
          <div className="flex items-center gap-1.5 md:gap-3 lg:gap-4 min-w-0">
            <div className="order-2 md:order-1">
              <TopNav />
            </div>
            <div className="order-1 md:order-2 flex items-center shrink-0">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Full-Width Main Content Offset + Global Footer */}
      <div className="pt-14 min-h-screen flex flex-col">
        <div className="flex-1">{children}</div>
        <Footer />
      </div>
    </div>
  );
}

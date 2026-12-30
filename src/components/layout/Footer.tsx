import Link from "next/link";
import { Mail, ArrowUpRight } from "lucide-react";
import { AppLogo } from "@/components/ui/AppLogo";

const GITHUB_REPO_URL = "https://github.com/siddw09/tailcheck";
const CONTACT_EMAIL = "siddheshwaghmare9m@gmail.com";

export function Footer() {
  return (
    <footer className="w-full border-t border-surface-variant bg-surface-container-lowest text-on-surface">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-3 items-start md:items-center gap-6">
        {/* Left: Brand & Mission */}
        <div className="space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <AppLogo />
            <span className="text-sm font-semibold tracking-tight text-on-surface group-hover:text-primary transition-colors">
              Tailcheck.io
            </span>
          </Link>
          <p className="text-xs text-on-surface-variant max-w-xs leading-relaxed">
            Open-access aviation intelligence for avgeeks.
          </p>
        </div>

        {/* Center: Quick Links */}
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center md:justify-center gap-x-5 gap-y-2 text-xs font-medium text-on-surface-variant"
        >
          <Link
            href="/#live-radar"
            className="hover:text-primary transition-colors py-1"
          >
            Live Radar
          </Link>
          <Link
            href="/catalog"
            className="hover:text-primary transition-colors py-1"
          >
            Search &amp; Compare
          </Link>
          <Link
            href="/3d"
            className="hover:text-primary transition-colors py-1"
          >
            3D Liveries
          </Link>
        </nav>

        {/* Right: Builder Credit, Contact & GitHub */}
        <div className="flex flex-col md:items-end gap-2 text-xs">
          <div className="font-medium text-on-surface">
            Built by Siddhesh Waghmare
          </div>
          <div className="flex flex-wrap items-center md:justify-end gap-x-4 gap-y-1.5 text-on-surface-variant">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact</span>
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              <span>Contribute on GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
          <p className="text-[11px] text-on-surface-variant/80 md:text-right">
            Pull requests, bug reports &amp; model contributions welcome.
          </p>
        </div>
      </div>
    </footer>
  );
}

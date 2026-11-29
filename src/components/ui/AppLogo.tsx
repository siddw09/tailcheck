import Image from "next/image";

interface AppLogoProps {
  className?: string;
}

/**
 * Reusable Tailcheck.io navbar logo mark.
 *
 * To swap in a custom logo later:
 * 1. Replace `/public/images/logo-placeholder.svg` with your own SVG/PNG, OR
 * 2. Update `src` below to `/images/your-logo.png` (keep `width={32} height={32}`).
 */
export function AppLogo({ className = "" }: AppLogoProps) {
  return (
    <div
      className={`w-8 h-8 rounded-lg bg-primary-container border border-surface-variant/40 flex items-center justify-center overflow-hidden shadow-sm shrink-0 ${className}`}
    >
      <Image
        src="/images/logo-placeholder.svg"
        alt="Tailcheck.io logo"
        width={32}
        height={32}
        className="w-8 h-8 object-contain"
        priority
      />
    </div>
  );
}

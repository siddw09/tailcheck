import Link from "next/link";
import { SearchX } from "lucide-react";

const SAMPLE_CHIPS = ["VT-JRA", "G-EZBZ", "AE01CE", "40621D"];

interface NotFoundCardProps {
  query: string;
  message?: string;
}

export function NotFoundCard({
  query,
  message = "No aircraft or ICAO allocation block matched this query.",
}: NotFoundCardProps) {
  return (
    <section className="max-w-xl mx-auto rounded-xl bg-surface-container-lowest border border-surface-variant p-6 sm:p-8 text-center space-y-5">
      <div className="w-12 h-12 mx-auto rounded-xl bg-surface-container-low border border-surface-variant flex items-center justify-center text-on-surface-variant">
        <SearchX className="w-6 h-6" />
      </div>

      <div className="space-y-2">
        <div className="inline-block px-3 py-1 rounded-md bg-surface-container-low border border-surface-variant font-mono text-sm font-semibold text-on-surface uppercase">
          {query || "EMPTY"}
        </div>
        <h1 className="text-xl font-semibold text-on-surface">
          Airframe Not Found
        </h1>
        <p className="text-sm text-on-surface-variant">{message}</p>
      </div>

      <div className="pt-4 border-t border-surface-variant space-y-2.5 text-left">
        <p className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
          FORMAT TIPS · TRY AN EXAMPLE
        </p>
        <ul className="text-xs text-on-surface-variant space-y-1 list-disc list-inside">
          <li>
            6-character ICAO24 Mode-S hex (e.g.,{" "}
            <span className="font-mono text-on-surface">4010EE</span>,{" "}
            <span className="font-mono text-on-surface">AE01CE</span>)
          </li>
          <li>
            National tail registration (e.g.,{" "}
            <span className="font-mono text-on-surface">G-EZBZ</span>,{" "}
            <span className="font-mono text-on-surface">VT-JRA</span>,{" "}
            <span className="font-mono text-on-surface">N12345</span>)
          </li>
        </ul>

        <div className="flex flex-wrap gap-2 pt-2">
          {SAMPLE_CHIPS.map((chip) => (
            <Link
              key={chip}
              href={`/aircraft/${encodeURIComponent(chip)}`}
              className="px-3 py-1 rounded-full border border-surface-variant bg-surface-container-low hover:border-primary hover:text-primary font-mono text-xs text-on-surface transition-colors"
            >
              {chip}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

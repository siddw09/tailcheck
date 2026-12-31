import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SearchBar } from "@/components/aircraft/SearchBar";
import { AircraftLiveDossier } from "@/components/aircraft/AircraftLiveDossier";
import { NotFoundCard } from "@/components/aircraft/NotFoundCard";
import { RecentRecorder } from "@/components/aircraft/RecentRecorder";
import { normalizeAircraftQuery } from "@/lib/aviation/normalize";
import { lookupAircraft } from "@/lib/aviation/lookup-service";

export const dynamic = "force-dynamic";

interface AircraftDetailPageProps {
  params: Promise<{ query: string }>;
}

export default async function AircraftDetailPage({
  params,
}: AircraftDetailPageProps) {
  const { query } = await params;
  let decoded: string;
  try {
    decoded = decodeURIComponent(query);
  } catch {
    return (
      <AppShell>
        <div className="border-b border-surface-variant bg-surface-container-lowest/95 backdrop-blur px-4 sm:px-6 py-3">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-on-surface-variant hover:text-primary shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Link>
            <div className="flex-1">
              <SearchBar initialQuery="" compact />
            </div>
          </div>
        </div>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <NotFoundCard
            query={query}
            message="Malformed aircraft query encoding. Enter a valid registration or 6-character ICAO24 hex."
          />
        </main>
      </AppShell>
    );
  }
  const normalized = normalizeAircraftQuery(decoded);

  if (!normalized.ok) {
    return (
      <AppShell>
        <div className="border-b border-surface-variant bg-surface-container-lowest/95 backdrop-blur px-4 sm:px-6 py-3">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-on-surface-variant hover:text-primary shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Link>
            <div className="flex-1">
              <SearchBar initialQuery={decoded} compact />
            </div>
          </div>
        </div>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <NotFoundCard query={decoded} message={normalized.error} />
        </main>
      </AppShell>
    );
  }

  let result: Awaited<ReturnType<typeof lookupAircraft>> | null = null;
  let serviceError: string | null = null;
  try {
    result = await lookupAircraft(normalized.data);
  } catch (err) {
    console.error(
      `[aircraft/${normalized.data.query}] Lookup service error:`,
      err
    );
    serviceError =
      process.env.NODE_ENV === "production"
        ? "Please try again shortly."
        : err instanceof Error
          ? err.message
          : "Unable to reach aircraft registry or database.";
  }

  return (
    <AppShell>
      {/* Sticky Sub-Header */}
      <div className="sticky top-14 z-30 border-b border-surface-variant bg-surface-container-lowest/95 backdrop-blur px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-on-surface-variant hover:text-primary shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <div className="flex-1">
            <SearchBar initialQuery={normalized.data.query} compact />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {serviceError || !result ? (
          <section className="max-w-xl mx-auto rounded-xl bg-surface-container-lowest border border-error/40 p-6 sm:p-8 text-center space-y-3">
            <h1 className="text-xl font-semibold text-error">
              Service Unavailable
            </h1>
            <p className="text-sm text-on-surface-variant">
              The aircraft lookup service encountered a database or upstream
              error. Check server logs and <code className="font-mono">/api/v1/health</code>.
            </p>
            <p className="font-mono text-xs text-on-surface-variant bg-surface-container-low p-2.5 rounded border border-surface-variant">
              {serviceError}
            </p>
          </section>
        ) : result.status === "not_found" ? (
          <NotFoundCard query={normalized.data.query} message={result.error} />
        ) : (
          <>
            <RecentRecorder query={normalized.data.query} />
            <AircraftLiveDossier
              aircraft={result.aircraft}
              sourceLabel={result.source}
              isPartialMatch={result.status === "partial_hex_match"}
              queryLabel={normalized.data.query}
            />
          </>
        )}
      </main>
    </AppShell>
  );
}

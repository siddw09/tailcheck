import Image from "next/image";
import { Camera, ExternalLink } from "lucide-react";
import type { IAircraftPhoto } from "@/lib/db/models/AircraftCache";

interface PhotoCardProps {
  photo: IAircraftPhoto | null;
  altLabel: string;
}

export function PhotoCard({ photo, altLabel }: PhotoCardProps) {
  return (
    <section className="lg:col-span-5 rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden flex flex-col justify-between">
      <div className="px-4 py-2.5 bg-surface-container-low border-b border-surface-variant flex items-center justify-between">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          Airframe Photography
        </span>
        <Camera className="w-3.5 h-3.5 text-on-surface-variant" />
      </div>

      <div className="relative w-full aspect-[16/10] bg-surface-container-low flex items-center justify-center overflow-hidden">
        {photo ? (
          <Image
            src={photo.largeUrl}
            alt={`Photograph of ${altLabel}`}
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 px-4 text-center text-on-surface-variant">
            <svg
              viewBox="0 0 120 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="w-24 h-10 opacity-45"
              aria-hidden="true"
            >
              <path d="M12 28h76l18-10 4 2-12 12h10l6 4-8 2H18l-10-4 4-6z" />
              <path d="M46 28l18-16h8l-10 16" />
              <path d="M22 28l-6-10h5l7 10" />
            </svg>
            <span className="font-mono text-[11px] uppercase tracking-wider">
              No spotter photo available yet
            </span>
          </div>
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-surface-variant bg-surface-container-lowest flex items-center justify-between text-xs text-on-surface-variant">
        {photo ? (
          <a
            href={photo.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
          >
            <span>Photo © {photo.photographer}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="font-mono text-[11px] text-on-surface-variant/80">
            PLANESPOTTERS.NET · UNLISTED
          </span>
        )}
      </div>
    </section>
  );
}

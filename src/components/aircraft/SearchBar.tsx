"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Crosshair, X, ArrowRight } from "lucide-react";
import { normalizeAircraftQuery } from "@/lib/aviation/normalize";
import { addRecentLookup } from "@/lib/recent-lookups";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  initialQuery?: string;
  compact?: boolean;
}

export function SearchBar({ initialQuery = "", compact = false }: SearchBarProps) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = normalizeAircraftQuery(value);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError(null);
    addRecentLookup(result.data.query);
    router.push(`/aircraft/${encodeURIComponent(result.data.query)}`);
  }

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        noValidate
        className={cn(
          "w-full bg-surface-container-lowest border border-surface-variant focus-within:border-primary rounded-xl flex items-center transition-colors",
          compact ? "h-10 px-1.5" : "h-14 p-1.5 shadow-xs"
        )}
      >
        <div className="pl-2.5 pr-2 text-on-surface-variant flex items-center justify-center shrink-0">
          <Crosshair className={compact ? "w-4 h-4" : "w-5 h-5"} />
        </div>

        <input
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Enter tail number (G-EZBZ) or ICAO hex (4010EE)"
          aria-label="Aircraft registration or ICAO24 hex code"
          aria-invalid={error ? "true" : "false"}
          autoComplete="off"
          spellCheck={false}
          className={cn(
            "w-full bg-transparent font-mono text-on-surface placeholder:text-outline-variant outline-none px-1 tracking-wide uppercase",
            compact ? "text-xs" : "text-[13px]"
          )}
        />

        {value.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setError(null);
            }}
            aria-label="Clear search"
            className="p-1.5 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <button
          type="submit"
          className={cn(
            "rounded-lg bg-primary hover:bg-primary-container text-white font-semibold tracking-tight flex items-center gap-1.5 transition-all duration-150 active:scale-[0.98] shrink-0 cursor-pointer",
            compact ? "h-7 px-3 text-xs" : "h-11 px-5 text-[14px]"
          )}
        >
          <span>Lookup</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {error && (
        <p
          role="alert"
          className="mt-2 px-3 py-1.5 rounded-lg bg-error-container/50 text-error text-xs font-medium"
        >
          {error}
        </p>
      )}
    </div>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { History, Trash2 } from "lucide-react";
import { clearRecentLookups, getRecentLookups } from "@/lib/recent-lookups";

const EMPTY_LIST: string[] = [];
let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_LIST;

function subscribe(callback: () => void) {
  window.addEventListener("tailcheck-recent-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("tailcheck-recent-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): string[] {
  const raw = window.localStorage.getItem("tailcheck_recent");
  if (raw === cachedRaw) {
    return cachedParsed;
  }
  cachedRaw = raw;
  cachedParsed = getRecentLookups();
  return cachedParsed;
}

function getServerSnapshot(): string[] {
  return EMPTY_LIST;
}

export function RecentLookups() {
  const items = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  if (items.length === 0) {
    return null;
  }

  function handleClear() {
    clearRecentLookups();
    cachedRaw = null;
    cachedParsed = EMPTY_LIST;
    window.dispatchEvent(new Event("tailcheck-recent-change"));
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-on-surface-variant">
          <History className="w-3 h-3" />
          <span>RECENT LOOKUPS</span>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-error transition-colors cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {items.map((query) => (
          <Link
            key={query}
            href={`/aircraft/${encodeURIComponent(query)}`}
            className="px-2.5 py-1 rounded-md border border-surface-variant bg-surface-container-lowest hover:border-primary hover:text-primary font-mono text-[11px] font-medium text-on-surface transition-colors"
          >
            {query}
          </Link>
        ))}
      </div>
    </div>
  );
}

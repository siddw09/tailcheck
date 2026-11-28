"use client";

import { useEffect } from "react";
import { addRecentLookup } from "@/lib/recent-lookups";

export function RecentRecorder({ query }: { query: string }) {
  useEffect(() => {
    addRecentLookup(query);
  }, [query]);

  return null;
}

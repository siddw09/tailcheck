const STORAGE_KEY = "tailcheck_recent";
const MAX_RECENT = 6;

export function getRecentLookups(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string" && item.length > 0)
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

export function addRecentLookup(query: string): string[] {
  if (typeof window === "undefined") return [];
  const normalized = query.trim().toUpperCase();
  if (!normalized) return getRecentLookups();

  const existing = getRecentLookups().filter((item) => item !== normalized);
  const updated = [normalized, ...existing].slice(0, MAX_RECENT);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore quota errors
  }
  return updated;
}

export function clearRecentLookups(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

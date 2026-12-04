const DEFAULT_LIMIT = 30;
const DEFAULT_WINDOW_MS = 60_000;

const requestLog = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMs: number;
}

/**
 * Sliding-window IP rate limiter (default: 30 requests / minute / IP).
 */
export function checkRateLimit(
  ip: string,
  limit: number = DEFAULT_LIMIT,
  windowMs: number = DEFAULT_WINDOW_MS,
  now: number = Date.now()
): RateLimitResult {
  const key = ip || "127.0.0.1";
  const windowStart = now - windowMs;
  const timestamps = (requestLog.get(key) ?? []).filter(
    (ts) => ts > windowStart
  );

  if (timestamps.length >= limit) {
    requestLog.set(key, timestamps);
    const oldest = timestamps[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      resetMs: Math.max(0, oldest + windowMs - now),
    };
  }

  timestamps.push(now);
  requestLog.set(key, timestamps);

  // Prevent unbounded growth on long-lived instances
  if (requestLog.size > 5000) {
    for (const [entryKey, entryTimestamps] of requestLog.entries()) {
      const active = entryTimestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        requestLog.delete(entryKey);
      }
    }
    while (requestLog.size > 5000) {
      const firstKey = requestLog.keys().next().value;
      if (firstKey === undefined) break;
      requestLog.delete(firstKey);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - timestamps.length),
    resetMs: windowMs,
  };
}

const VALID_IP_CHARS = /^[0-9a-fA-F:.]{3,64}$/;

export function extractClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first && VALID_IP_CHARS.test(first)) return first;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp && VALID_IP_CHARS.test(realIp)) return realIp;

  return "127.0.0.1";
}

export function resetRateLimiter(): void {
  requestLog.clear();
}

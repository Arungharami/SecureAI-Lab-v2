/**
 * Fixed-window rate limiter keyed by client identifier.
 *
 * In-memory: limits apply per server instance. On serverless platforms this is
 * a best-effort abuse brake, not a guarantee. A shared store (e.g. Redis) is
 * required for strict limits; see docs/DECISIONS.md (ADR-007).
 */
export interface RateLimiter {
  check(key: string, now?: number): { allowed: boolean; remaining: number; resetMs: number };
}

export function createRateLimiter(limit: number, windowMs: number, maxKeys = 10_000): RateLimiter {
  const hits = new Map<string, { count: number; start: number }>();
  return {
    check(key, now = Date.now()) {
      let entry = hits.get(key);
      if (!entry || now - entry.start >= windowMs) {
        if (hits.size >= maxKeys) hits.clear(); // bound memory under abuse
        entry = { count: 0, start: now };
        hits.set(key, entry);
      }
      entry.count++;
      const allowed = entry.count <= limit;
      return { allowed, remaining: Math.max(0, limit - entry.count), resetMs: entry.start + windowMs - now };
    },
  };
}

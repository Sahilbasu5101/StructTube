/**
 * Lightweight in-memory sliding-window IP rate limiter.
 * Protects auth and metadata lookup endpoints from brute-force / spam.
 */
export function createRateLimiter({
  windowMs = 60_000,
  maxRequests = 30,
  message = "Too many requests. Please slow down and try again shortly.",
} = {}) {
  const hits = new Map();

  // Periodically prune expired keys so memory never grows unbounded
  const cleanupInterval = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) hits.delete(key);
      else hits.set(key, fresh);
    }
  }, windowMs);

  // Allow Node process to exit cleanly without waiting for this timer
  if (typeof cleanupInterval.unref === "function") {
    cleanupInterval.unref();
  }

  return function rateLimitMiddleware(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    const cutoff = now - windowMs;

    const recent = (hits.get(key) || []).filter((ts) => ts > cutoff);
    if (recent.length >= maxRequests) {
      return res.status(429).json({ message });
    }

    recent.push(now);
    hits.set(key, recent);
    next();
  };
}

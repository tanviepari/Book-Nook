/**
 * Lightweight in-memory IP sliding-window rate limiter to protect Gemini & auth endpoints.
 */
export function createRateLimiter({ windowMs = 10 * 60 * 1000, max = 20, message } = {}) {
  const hits = new Map();

  // Periodically prune expired buckets so memory stays bounded
  const pruneTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (entry.resetAt <= now) {
        hits.delete(key);
      }
    }
  }, windowMs);
  if (typeof pruneTimer.unref === "function") {
    pruneTimer.unref();
  }

  return function rateLimiter(req, res, next) {
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    let entry = hits.get(ip);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(ip, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, max - entry.count);
    res.setHeader("X-RateLimit-Limit", String(max));
    res.setHeader("X-RateLimit-Remaining", String(remaining));

    if (entry.count > max) {
      const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(429).json({
        error:
          message ||
          "The librarian needs a quick breather. Please wait a few minutes and try again.",
      });
    }

    next();
  };
}

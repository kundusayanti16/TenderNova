/**
 * In-Memory Authentication Rate Limiter (lib/rateLimit.js)
 *
 * Protects login and registration routes from brute-force attempts
 * using a sliding window per client IP/key.
 */

const store = global.rateLimitStore || new Map();
if (!global.rateLimitStore) {
  global.rateLimitStore = store;
}

/**
 * Checks whether a key (e.g., IP + action) has exceeded allowed attempts.
 * @param {string} key
 * @param {number} maxAttempts
 * @param {number} windowMs
 * @returns {{ allowed: boolean, remaining: number, retryAfterSeconds: number }}
 */
export function checkRateLimit(key, maxAttempts = 15, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const entry = store.get(key) || { timestamps: [] };

  // Filter out timestamps outside the active window
  const recent = entry.timestamps.filter((ts) => now - ts < windowMs);

  if (recent.length >= maxAttempts) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.ceil((windowMs - (now - oldest)) / 1000);
    store.set(key, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(retryAfterSeconds, 1),
    };
  }

  recent.push(now);
  store.set(key, { timestamps: recent });

  return {
    allowed: true,
    remaining: Math.max(maxAttempts - recent.length, 0),
    retryAfterSeconds: 0,
  };
}

/**
 * Extracts client IP safely from Next.js Request headers.
 */
export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || '127.0.0.1';
}

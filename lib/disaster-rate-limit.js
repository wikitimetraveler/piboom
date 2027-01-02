/**
 * Bounded-memory tiered rate-limit middleware for disaster & personal-project APIs.
 * Protects paid quotas (OpenAI, Mapbox, TTS) and upstream feeds without external deps.
 * Development work by David Lane
 */

const DEFAULT_MAX_KEYS = 5000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** @type {Set<() => void>} */
const resetRegistry = new Set();

export function getRateLimitClientIp(req) {
  if (req?.ip) return String(req.ip).replace(/^::ffff:/, '').trim() || 'unknown';
  const forwarded = String(req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded.replace(/^::ffff:/, '') || 'unknown';
}

function pruneMap(map, now, windowMs, maxKeys) {
  for (const [key, entry] of map.entries()) {
    if (now - entry.windowStart >= windowMs) {
      map.delete(key);
    }
  }
  if (map.size >= maxKeys) {
    const excess = map.size - maxKeys + 1;
    let removed = 0;
    for (const key of map.keys()) {
      map.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

/**
 * Create a reusable sliding/fixed-window rate limiter with optional daily cap.
 *
 * @param {object} opts
 * @param {string} opts.name
 * @param {number} [opts.windowMs=60000]
 * @param {number} [opts.max=60]
 * @param {number|null} [opts.dailyMax=null]
 * @param {number} [opts.maxKeys=5000]
 * @param {(req: any) => string} [opts.keyFn]
 * @param {(req: any) => boolean} [opts.skip]
 */
export function createRateLimiter({
  name,
  windowMs = 60_000,
  max = 60,
  dailyMax = null,
  maxKeys = DEFAULT_MAX_KEYS,
  keyFn = getRateLimitClientIp,
  skip = null,
} = {}) {
  const windowBuckets = new Map();
  const dailyBuckets = new Map();
  let lastPruneAt = 0;

  function maybePrune(now) {
    if (now - lastPruneAt < Math.min(windowMs, 60_000) && windowBuckets.size < maxKeys) return;
    lastPruneAt = now;
    pruneMap(windowBuckets, now, windowMs, maxKeys);
    if (dailyMax != null) pruneMap(dailyBuckets, now, DAY_MS, maxKeys);
  }

  function reset() {
    windowBuckets.clear();
    dailyBuckets.clear();
    lastPruneAt = 0;
  }

  resetRegistry.add(reset);

  function check(key, now = Date.now()) {
    maybePrune(now);
    const id = String(key || 'unknown');

    let w = windowBuckets.get(id);
    if (!w || now - w.windowStart >= windowMs) {
      if (!w && windowBuckets.size >= maxKeys) pruneMap(windowBuckets, now, windowMs, maxKeys);
      w = { windowStart: now, count: 0 };
      windowBuckets.set(id, w);
    }

    let d = null;
    if (dailyMax != null) {
      d = dailyBuckets.get(id);
      if (!d || now - d.windowStart >= DAY_MS) {
        if (!d && dailyBuckets.size >= maxKeys) pruneMap(dailyBuckets, now, DAY_MS, maxKeys);
        d = { windowStart: now, count: 0 };
        dailyBuckets.set(id, d);
      }
      if (d.count + 1 > dailyMax) {
        const retryAfterSec = Math.max(1, Math.ceil((d.windowStart + DAY_MS - now) / 1000));
        return { ok: false, remaining: 0, retryAfterSec, scope: 'daily' };
      }
    }

    if (w.count + 1 > max) {
      const retryAfterSec = Math.max(1, Math.ceil((w.windowStart + windowMs - now) / 1000));
      return { ok: false, remaining: 0, retryAfterSec, scope: 'window' };
    }

    w.count += 1;
    if (d) d.count += 1;

    const remainingWindow = Math.max(0, max - w.count);
    const remainingDaily = d ? Math.max(0, dailyMax - d.count) : remainingWindow;
    return {
      ok: true,
      remaining: Math.min(remainingWindow, remainingDaily),
      retryAfterSec: 0,
      scope: 'ok',
    };
  }

  function middleware(req, res, next) {
    if (process.env.DISABLE_RATE_LIMIT === '1') return next();
    if (process.env.NODE_ENV === 'test' && req?.headers?.['x-enforce-rate-limit'] !== '1') {
      return next();
    }
    if (typeof skip === 'function' && skip(req)) return next();

    const key = keyFn(req);
    const verdict = check(key);
    if (typeof res?.setHeader === 'function') {
      res.setHeader('X-RateLimit-Remaining', String(verdict.remaining));
      res.setHeader('X-RateLimit-Policy', `${name || 'default'};w=${Math.round(windowMs / 1000)};m=${max}`);
    }
    if (!verdict.ok) {
      if (typeof res?.setHeader === 'function') {
        res.setHeader('Retry-After', String(verdict.retryAfterSec));
      }
      const message = verdict.scope === 'daily'
        ? `Daily limit reached. Please try again in ${verdict.retryAfterSec}s.`
        : `Too many requests. Please try again in ${verdict.retryAfterSec}s.`;
      return res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        error: message,
        retryAfterSec: verdict.retryAfterSec,
      });
    }
    return next();
  }

  middleware.check = check;
  middleware.reset = reset;
  middleware.stats = () => ({ windowKeys: windowBuckets.size, dailyKeys: dailyBuckets.size });
  return middleware;
}

export function resetAllRateLimiters() {
  for (const reset of resetRegistry) reset();
}

/** Shared pre-tuned tiers for a personal/portfolio deployment. */
export const disasterRateLimiters = Object.freeze({
  authLogin: createRateLimiter({ name: 'auth-login', windowMs: 15 * 60_000, max: 12, dailyMax: 60 }),
  paidAi: createRateLimiter({ name: 'paid-ai', windowMs: 60_000, max: 12, dailyMax: 80 }),
  geocode: createRateLimiter({ name: 'geocode', windowMs: 60_000, max: 15, dailyMax: 150 }),
  heavy: createRateLimiter({ name: 'heavy', windowMs: 60_000, max: 15 }),
  read: createRateLimiter({ name: 'read', windowMs: 60_000, max: 120 }),
  write: createRateLimiter({ name: 'write', windowMs: 60_000, max: 20 }),
  policyWrite: createRateLimiter({ name: 'policy-write', windowMs: 60_000, max: 30 }),
  sync: createRateLimiter({ name: 'sync', windowMs: 2 * 60_000, max: 2 }),
  refresh: createRateLimiter({ name: 'refresh', windowMs: 5 * 60_000, max: 2 }),
});

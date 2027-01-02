/**
 * In-memory cache + per-IP rate limits for live disaster briefing/crawl endpoints.
 */

const ENDPOINT_CONFIG = {
  'daily-briefing': { maxPerWindow: 12, windowMs: 60_000, cacheTtlMs: 10 * 60_000 },
  'web-crawl': { maxPerWindow: 8, windowMs: 60_000, cacheTtlMs: 10 * 60_000 },
};

const MAX_CACHE_ENTRIES = 200;
const MAX_RATE_BUCKETS = 5000;

const responseCache = new Map();
const rateBuckets = new Map();

function pruneExpired(map, maxEntries, isExpired) {
  for (const [key, entry] of map.entries()) {
    if (isExpired(entry)) map.delete(key);
  }
  if (map.size >= maxEntries) {
    const excess = map.size - maxEntries + 1;
    let removed = 0;
    for (const key of map.keys()) {
      map.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

export function getRequestIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return (forwarded || req.ip || 'unknown').replace(/^::ffff:/, '');
}

export function buildDisasterLiveCacheKey(endpoint, params = {}) {
  const parts = Object.keys(params)
    .sort()
    .map((key) => `${key}=${String(params[key])}`);
  return `${endpoint}?${parts.join('&')}`;
}

export function checkDisasterLiveRateLimit(ip, endpoint) {
  const cfg = ENDPOINT_CONFIG[endpoint];
  if (!cfg) return { ok: true };

  const bucketKey = `${ip}:${endpoint}`;
  const now = Date.now();
  if (rateBuckets.size >= MAX_RATE_BUCKETS) {
    pruneExpired(rateBuckets, MAX_RATE_BUCKETS, (entry) => now - entry.windowStart >= cfg.windowMs);
  }
  let bucket = rateBuckets.get(bucketKey);

  if (!bucket || now - bucket.windowStart >= cfg.windowMs) {
    bucket = { windowStart: now, count: 0 };
  }

  bucket.count += 1;
  rateBuckets.set(bucketKey, bucket);

  if (bucket.count > cfg.maxPerWindow) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((bucket.windowStart + cfg.windowMs - now) / 1000)
    );
    return { ok: false, retryAfterSec };
  }

  return { ok: true };
}

export function getDisasterLiveCache(endpoint, cacheKey) {
  const cfg = ENDPOINT_CONFIG[endpoint];
  if (!cfg) return null;

  const fullKey = `${endpoint}:${cacheKey}`;
  const entry = responseCache.get(fullKey);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    responseCache.delete(fullKey);
    return null;
  }

  return entry.data;
}

export function setDisasterLiveCache(endpoint, cacheKey, data) {
  const cfg = ENDPOINT_CONFIG[endpoint];
  if (!cfg) return;

  const now = Date.now();
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    pruneExpired(responseCache, MAX_CACHE_ENTRIES, (entry) => now > entry.expiresAt);
  }
  const fullKey = `${endpoint}:${cacheKey}`;
  responseCache.set(fullKey, {
    data,
    expiresAt: now + cfg.cacheTtlMs,
  });
}

/** @internal test helper */
export function resetDisasterLiveEndpointGuard() {
  responseCache.clear();
  rateBuckets.clear();
}

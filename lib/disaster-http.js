/**
 * Shared resilient HTTP helper (timeout + bounded retry/backoff) and safe error detail helper.
 * Development work by David Lane
 */

const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err) {
  if (!err) return false;
  const name = String(err.name || '');
  return name === 'AbortError' || name === 'TimeoutError' || name === 'TypeError';
}

function parseRetryAfterMs(response, maxDelayMs) {
  const raw = response?.headers?.get?.('retry-after');
  if (!raw) return null;
  const seconds = Number(raw);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, maxDelayMs);
  }
  return null;
}

/**
 * Fetch wrapper with timeout and exponential backoff retries on transient failures.
 *
 * @param {string} url
 * @param {RequestInit} [options]
 * @param {{ timeoutMs?: number, retries?: number, baseDelayMs?: number, maxDelayMs?: number, fetchImpl?: Function, sleepImpl?: Function }} [retryOpts]
 */
export async function fetchWithRetry(url, options = {}, retryOpts = {}) {
  const {
    timeoutMs = 20_000,
    retries = 2,
    baseDelayMs = 400,
    maxDelayMs = 5_000,
    fetchImpl = globalThis.fetch,
    sleepImpl = defaultSleep,
  } = retryOpts;

  const isGlobalFetch = fetchImpl === globalThis.fetch;
  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const reqOpts = { ...options };
    if (!reqOpts.signal && isGlobalFetch && typeof AbortSignal?.timeout === 'function') {
      reqOpts.signal = AbortSignal.timeout(timeoutMs);
    }

    try {
      const resp = await fetchImpl(url, reqOpts);
      if (!RETRYABLE_STATUSES.has(resp.status) || attempt >= retries) {
        return resp;
      }
      const delay = parseRetryAfterMs(resp, maxDelayMs) ?? Math.min(baseDelayMs * (2 ** attempt), maxDelayMs);
      await sleepImpl(delay);
    } catch (err) {
      lastError = err;
      if (!isRetryableError(err) || attempt >= retries) {
        throw err;
      }
      const delay = Math.min(baseDelayMs * (2 ** attempt), maxDelayMs);
      await sleepImpl(delay);
    }
  }

  throw lastError || new Error(`Request failed: ${url}`);
}

/**
 * Suppress internal error details in production HTTP responses while keeping them in dev/test.
 */
export function safeErrorDetails(err) {
  if (process.env.NODE_ENV === 'production') return undefined;
  return err?.message || String(err);
}

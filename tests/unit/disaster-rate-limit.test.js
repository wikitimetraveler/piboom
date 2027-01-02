/**
 * Development work by David Lane
 */
import { jest } from '@jest/globals';
import { createRateLimiter, resetAllRateLimiters } from '../../lib/disaster-rate-limit.js';

const createRes = () => {
  const headers = {};
  const res = { headers };
  res.setHeader = jest.fn((k, v) => { headers[k] = v; });
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('disaster-rate-limit', () => {
  afterEach(() => {
    resetAllRateLimiters();
    delete process.env.DISABLE_RATE_LIMIT;
  });

  test('enforces per-window max and returns 429 with Retry-After', () => {
    const limiter = createRateLimiter({ name: 'test-win', windowMs: 60_000, max: 3 });
    const req = { ip: '203.0.113.5', headers: { 'x-enforce-rate-limit': '1' } };
    const next = jest.fn();

    for (let i = 0; i < 3; i += 1) {
      const res = createRes();
      limiter(req, res, next);
      expect(res.status).not.toHaveBeenCalled();
    }
    expect(next).toHaveBeenCalledTimes(3);

    const blocked = createRes();
    limiter(req, blocked, next);
    expect(blocked.status).toHaveBeenCalledWith(429);
    expect(blocked.headers['Retry-After']).toBeTruthy();
    expect(blocked.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, code: 'RATE_LIMITED' })
    );
  });

  test('enforces dailyMax independently from short window', () => {
    const limiter = createRateLimiter({ name: 'test-daily', windowMs: 1000, max: 10, dailyMax: 2 });
    expect(limiter.check('1.2.3.4', 1_000).ok).toBe(true);
    expect(limiter.check('1.2.3.4', 5_000).ok).toBe(true);
    const blocked = limiter.check('1.2.3.4', 10_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.scope).toBe('daily');
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });

  test('bounds memory by evicting oldest keys when maxKeys exceeded', () => {
    const limiter = createRateLimiter({ name: 'test-cap', windowMs: 60_000, max: 5, maxKeys: 3 });
    limiter.check('ip-1', 100);
    limiter.check('ip-2', 100);
    limiter.check('ip-3', 100);
    limiter.check('ip-4', 100);
    expect(limiter.stats().windowKeys).toBeLessThanOrEqual(3);
  });

  test('skips when DISABLE_RATE_LIMIT=1 or default NODE_ENV=test', () => {
    const limiter = createRateLimiter({ name: 'test-skip', windowMs: 60_000, max: 1 });
    const next = jest.fn();
    limiter({ ip: '127.0.0.1', headers: {} }, createRes(), next);
    limiter({ ip: '127.0.0.1', headers: {} }, createRes(), next);
    expect(next).toHaveBeenCalledTimes(2);

    process.env.DISABLE_RATE_LIMIT = '1';
    limiter({ ip: '127.0.0.1', headers: { 'x-enforce-rate-limit': '1' } }, createRes(), next);
    expect(next).toHaveBeenCalledTimes(3);
  });
});

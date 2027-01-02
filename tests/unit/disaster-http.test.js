/**
 * Development work by David Lane
 */
import { jest } from '@jest/globals';
import { fetchWithRetry, safeErrorDetails } from '../../lib/disaster-http.js';

describe('disaster-http', () => {
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  test('retries on 503 and 429 and returns successful response', async () => {
    const fetchImpl = jest
      .fn()
      .mockResolvedValueOnce({ status: 503, ok: false, headers: { get: () => null } })
      .mockResolvedValueOnce({ status: 429, ok: false, headers: { get: () => '0' } })
      .mockResolvedValueOnce({ status: 200, ok: true, json: async () => ({ ok: true }) });
    const sleepImpl = jest.fn().mockResolvedValue(undefined);

    const resp = await fetchWithRetry('https://example.test/api', {}, { fetchImpl, sleepImpl, retries: 2, baseDelayMs: 10 });
    expect(resp.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(sleepImpl).toHaveBeenCalledTimes(2);
  });

  test('does not retry on 400 or 404', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ status: 404, ok: false, headers: { get: () => null } });
    const sleepImpl = jest.fn().mockResolvedValue(undefined);

    const resp = await fetchWithRetry('https://example.test/missing', {}, { fetchImpl, sleepImpl, retries: 2 });
    expect(resp.status).toBe(404);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(sleepImpl).not.toHaveBeenCalled();
  });

  test('throws after exhausting retries on transient network error', async () => {
    const err = Object.assign(new Error('timeout'), { name: 'TimeoutError' });
    const fetchImpl = jest.fn().mockRejectedValue(err);
    const sleepImpl = jest.fn().mockResolvedValue(undefined);

    await expect(
      fetchWithRetry('https://example.test/slow', {}, { fetchImpl, sleepImpl, retries: 2, baseDelayMs: 1 })
    ).rejects.toThrow('timeout');
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(sleepImpl).toHaveBeenCalledTimes(2);
  });

  test('safeErrorDetails hides internal messages in production', () => {
    process.env.NODE_ENV = 'test';
    expect(safeErrorDetails(new Error('pg relation missing'))).toBe('pg relation missing');

    process.env.NODE_ENV = 'production';
    expect(safeErrorDetails(new Error('pg relation missing'))).toBeUndefined();
  });
});

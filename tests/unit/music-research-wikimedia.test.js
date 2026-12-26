/**
 * Development work by David Lane
 */
import { jest, describe, test, expect, beforeEach } from '@jest/globals';
import {
  createRes,
  MockWikimediaRateLimitError,
  mbGetEmpty
} from '../helpers/music-research-mocks.js';

const axiosGet = jest.fn();
const mbGet = mbGetEmpty();

await jest.unstable_mockModule('axios', () => ({
  default: { get: axiosGet }
}));

await jest.unstable_mockModule('../../services/musicbrainz.service.js', () => ({
  mbGet,
  MUSICBRAINZ_USER_AGENT: 'test-agent'
}));

await jest.unstable_mockModule('../../lib/google-api-key.js', () => ({
  getGoogleBrowserApiKey: jest.fn(() => ''),
  getGoogleServerApiKey: jest.fn(() => 'test-google-key')
}));

await jest.unstable_mockModule('../../services/free-geocoding.service.js', () => ({
  geocodeAddressFree: jest.fn(async (address) => ({
    latitude: 43.6532,
    longitude: -79.3832,
    formattedAddress: String(address || ''),
    validated: true
  })),
  default: {
    geocodeAddress: jest.fn(async (address) => ({
      latitude: 43.6532,
      longitude: -79.3832,
      formattedAddress: String(address || ''),
      validated: true
    }))
  }
}));

const {
  wikimediaApiGet,
  WikimediaRateLimitError,
  WIKIMEDIA_USER_AGENT,
  clearWikimediaCacheForTests
} = await import('../../services/music-research-wikimedia.service.js');

describe('music-research-wikimedia.service', () => {
  beforeEach(() => {
    axiosGet.mockReset();
    clearWikimediaCacheForTests();
  });

  test('retries on 429 then succeeds', async () => {
    axiosGet
      .mockResolvedValueOnce({
        status: 429,
        headers: { 'retry-after': '0' },
        data: null
      })
      .mockResolvedValueOnce({
        status: 200,
        headers: {},
        data: { ok: true }
      });

    const res = await wikimediaApiGet('https://en.wikipedia.org/w/api.php?test=retry', {
      maxAttempts: 3
    });

    expect(res.data).toEqual({ ok: true });
    expect(axiosGet).toHaveBeenCalledTimes(2);
  });

  test('returns cached data without second HTTP call', async () => {
    axiosGet.mockResolvedValue({
      status: 200,
      headers: {},
      data: { cached: true }
    });

    const url = 'https://en.wikipedia.org/w/api.php?test=cache';
    await wikimediaApiGet(url);
    await wikimediaApiGet(url);

    expect(axiosGet).toHaveBeenCalledTimes(1);
  });

  test('cache distinguishes query params', async () => {
    axiosGet.mockResolvedValue({
      status: 200,
      headers: {},
      data: { ok: true }
    });

    const base = 'https://en.wikipedia.org/w/api.php';
    await wikimediaApiGet(base, { params: { action: 'query', srsearch: 'a' } });
    await wikimediaApiGet(base, { params: { action: 'query', srsearch: 'a' } });
    await wikimediaApiGet(base, { params: { action: 'query', srsearch: 'b' } });

    expect(axiosGet).toHaveBeenCalledTimes(2);
  });

  test('sends Wikimedia User-Agent on requests', async () => {
    axiosGet.mockResolvedValue({
      status: 200,
      headers: {},
      data: {}
    });

    await wikimediaApiGet('https://en.wikipedia.org/w/api.php?ua=test');

    expect(axiosGet).toHaveBeenCalledWith(
      'https://en.wikipedia.org/w/api.php?ua=test',
      expect.objectContaining({
        headers: expect.objectContaining({
          'User-Agent': WIKIMEDIA_USER_AGENT
        })
      })
    );
  });

  test('throws WikimediaRateLimitError when retries exhausted', async () => {
    axiosGet.mockResolvedValue({
      status: 429,
      headers: { 'retry-after': '0' },
      data: null
    });

    await expect(
      wikimediaApiGet('https://en.wikipedia.org/w/api.php?test=limit', { maxAttempts: 2 })
    ).rejects.toBeInstanceOf(WikimediaRateLimitError);
  }, 15000);
});

describe('music-research map-data rate limit', () => {
  beforeEach(() => {
    axiosGet.mockReset();
    mbGet.mockReset();
    mbGet.mockResolvedValue({ data: { artists: [] } });
    clearWikimediaCacheForTests();
  });

  test('getMapData returns degraded payload when Wikimedia and MusicBrainz both fail for uncataloged artist', async () => {
    axiosGet.mockResolvedValue({
      status: 429,
      headers: { 'retry-after': '0' },
      data: null
    });

    const { getMapData } = await import('../../controllers/music-research.controller.js');
    const req = { body: { artist: 'Definitely Not In Catalog 99999' } };
    const res = createRes();

    await getMapData(req, res);

    expect(mbGet).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        mapData: [],
        timelineEvents: [],
        wikipediaRateLimited: true,
        degraded: true
      })
    );
  }, 20000);

  test('getMapData falls back to catalog data when Wikimedia and MusicBrainz fail for known artist', async () => {
    axiosGet.mockResolvedValue({
      status: 429,
      headers: { 'retry-after': '0' },
      data: null
    });

    const { getMapData } = await import('../../controllers/music-research.controller.js');
    const req = { body: { artist: 'The Band' } };
    const res = createRes();

    await getMapData(req, res);

    expect(mbGet).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        wikipediaRateLimited: true,
        mapData: expect.any(Array),
        timelineEvents: expect.any(Array)
      })
    );
  }, 20000);
});

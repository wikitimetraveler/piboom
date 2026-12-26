/**
 * Development work by David Lane
 */
import fs from 'node:fs/promises';
import { jest } from '@jest/globals';
import {
  SNAPSHOT_PATH,
  UNKNOWN_BRAND,
  buildDataset,
  createCountyLookup,
  getAlprCameras,
  normalizeBrand,
  parseDirections,
  resetAlprCamerasForTests,
  waitForAlprRefresh,
} from '../../services/alpr-cameras.service.js';

const square = (name, x) => ({
  properties: { name },
  geometry: { type: 'Polygon', coordinates: [[[x, 34], [x + 1, 34], [x + 1, 35], [x, 35], [x, 34]]] },
});
const countyOf = createCountyLookup({ features: [square('West', -119), square('East', -118)] });
const node = (id, fields = {}) => ({ type: 'node', id, lat: 34.5, lon: -118.5, timestamp: '2026-05-01T10:00:00Z', tags: {}, ...fields });

describe('alpr-cameras.service', () => {
  test('normalizeBrand groups spellings and falls back to the brand tag', () => {
    expect(normalizeBrand({ manufacturer: 'Flock Group Inc.' })).toBe('Flock Safety');
    expect(normalizeBrand({ manufacturer: 'Unknown', brand: 'Flock Safety' })).toBe('Flock Safety');
    expect(normalizeBrand({ brand: 'Mortorola Solutions' })).toBe('Motorola / Vigilant');
    expect(normalizeBrand({ manufacturer: 'AXIS' })).toBe('Axis');
    expect(normalizeBrand({ manufacturer: 'Leonardo' })).toBe('Other brands');
    expect(normalizeBrand({})).toBe(UNKNOWN_BRAND);
  });

  test('parseDirections reads degrees, lists, ranges and compass points', () => {
    expect(parseDirections('280')).toEqual([280]);
    expect(parseDirections('0;180;0')).toEqual([0, 180]);
    expect(parseDirections('338-23')).toEqual([1]);
    expect(parseDirections('NW')).toEqual([315]);
    expect(parseDirections('360')).toEqual([0]);
    expect(parseDirections('forward')).toEqual([]);
    expect(parseDirections(undefined)).toEqual([]);
  });

  test('createCountyLookup finds the county, including just off the outline', () => {
    expect(countyOf(34.5, -118.5)).toBe('West');
    expect(countyOf(34.5, -117.5)).toBe('East');
    expect(countyOf(34.5, -116.99)).toBe('East');
    expect(countyOf(40, -110)).toBeNull();
  });

  test('buildDataset keeps located cameras and marks what the map does not say', () => {
    const data = buildDataset(
      {
        osm3s: { timestamp_osm_base: '2026-12-26T00:00:00Z' },
        elements: [
          node(1, { tags: { manufacturer: 'Flock Safety', operator: 'Example PD', direction: '90' } }),
          { type: 'way', id: 2, center: { lat: 34.5, lon: -117.5 }, tags: {} },
          { type: 'node', id: 3, tags: {} },
        ],
      },
      countyOf
    );
    expect(data.asOf).toBe('2026-12-26T00:00:00Z');
    expect(data.cameras).toEqual([
      ['node/1', 34.5, -118.5, 0, 0, 0, [90], '2026-05-01'],
      ['way/2', 34.5, -117.5, 1, 1, -1, [], null],
    ]);
    expect(data.brands).toEqual(['Flock Safety', UNKNOWN_BRAND]);
  });

  describe('getAlprCameras', () => {
    let snapshot;
    const respond = (body) => jest.fn(async () => ({ ok: true, json: async () => body }));

    beforeAll(async () => {
      snapshot = JSON.parse(await fs.readFile(SNAPSHOT_PATH, 'utf8'));
    });
    beforeEach(() => {
      resetAlprCamerasForTests();
      jest.spyOn(console, 'warn').mockImplementation(() => {});
      jest.spyOn(console, 'log').mockImplementation(() => {});
    });
    afterEach(() => jest.restoreAllMocks());

    const daysAfterSnapshot = (days) => Date.parse(snapshot.asOf) + days * 86_400_000;

    test('the committed snapshot covers California and credits OpenStreetMap', () => {
      expect(snapshot.cameras.length).toBeGreaterThan(15000);
      expect(snapshot.counties).toHaveLength(new Set(snapshot.counties).size);
      expect(snapshot.brands).toContain('Flock Safety');
      expect(snapshot.attribution).toMatch(/OpenStreetMap/);
      expect(snapshot.cameras.every(([, lat, lng]) => lat > 32 && lat < 42.1 && lng > -124.6 && lng < -114)).toBe(true);
    });

    test('serves a recent snapshot without calling Overpass', async () => {
      const fetchFn = respond({});
      const data = await getAlprCameras({ fetchFn, now: daysAfterSnapshot(3) });
      expect(data.cameras).toHaveLength(snapshot.cameras.length);
      expect(fetchFn).not.toHaveBeenCalled();
    });

    test('answers with the old copy, then swaps in the refreshed one', async () => {
      const elements = snapshot.cameras.map((c, i) => node(i));
      const fetchFn = respond({ osm3s: { timestamp_osm_base: '2030-01-01T00:00:00Z' }, elements });
      const now = daysAfterSnapshot(8);
      expect((await getAlprCameras({ fetchFn, now })).asOf).toBe(snapshot.asOf);
      await waitForAlprRefresh();
      expect((await getAlprCameras({ fetchFn, now })).asOf).toBe('2030-01-01T00:00:00Z');
      expect(fetchFn).toHaveBeenCalledTimes(1);
    });

    test.each([
      ['a much smaller download', { elements: [node(1)] }],
      ['an Overpass timeout', { remark: 'runtime error: Query timed out', elements: [] }],
    ])('keeps the current copy after %s and waits before retrying', async (_name, body) => {
      const fetchFn = respond(body);
      const now = daysAfterSnapshot(8);
      await getAlprCameras({ fetchFn, now });
      await waitForAlprRefresh();
      const calls = fetchFn.mock.calls.length;
      expect((await getAlprCameras({ fetchFn, now: now + 60_000 })).asOf).toBe(snapshot.asOf);
      expect(fetchFn).toHaveBeenCalledTimes(calls);
    });
  });
});

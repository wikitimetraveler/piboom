/**
 * License-plate reader (ALPR) camera locations from OpenStreetMap, including Flock Safety.
 * Volunteers map these, so the list is never complete, and it holds locations only: no images
 * and no plate reads. The repo ships a snapshot (data/alpr/ca.json, npm run build:alpr-cameras).
 * A running server refreshes its own copy in the background once that is more than a week old.
 * Development work by David Lane
 */
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const SNAPSHOT_PATH = fileURLToPath(new URL('../data/alpr/ca.json', import.meta.url));
const COUNTIES_PATH = fileURLToPath(
  new URL('../public/finance/assets/geo/counties/CA.geojson', import.meta.url)
);

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
const OVERPASS_QUERY =
  '[out:json][timeout:120];area["ISO3166-2"="US-CA"][admin_level=4]->.ca;' +
  'nwr["surveillance:type"="ALPR"](area.ca);out center meta;';

const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000;
const RETRY_AFTER_MS = 60 * 60 * 1000;
/** A refresh that loses this share of cameras is treated as a bad download, not real removals. */
const MIN_KEEP_RATIO = 0.8;

export const UNKNOWN_BRAND = 'Brand not recorded';

/** Mappers spell each maker several ways. */
const BRAND_PATTERNS = [
  [/flock/i, 'Flock Safety'],
  [/mot+orola|mortorola|vigilant|avigilon/i, 'Motorola / Vigilant'],
  [/ubicquia/i, 'Ubicquia'],
  [/^axis\b/i, 'Axis'],
  [/genetec/i, 'Genetec'],
  [/^axon\b/i, 'Axon'],
  [/neology/i, 'Neology'],
  [/rekor/i, 'Rekor'],
  [/verkada/i, 'Verkada'],
];

export function normalizeBrand(tags = {}) {
  const raw = [tags.manufacturer, tags.brand]
    .map((v) => String(v || '').trim())
    .find((v) => v && !/^unknown$/i.test(v));
  if (!raw) return UNKNOWN_BRAND;
  return BRAND_PATTERNS.find(([pattern]) => pattern.test(raw))?.[1] || 'Other brands';
}

const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

/** OSM direction tag → degrees the camera faces. Handles "90", "0;180", "338-23" and "NW". */
export function parseDirections(value) {
  const out = new Set();
  for (const part of String(value ?? '').split(';')) {
    const text = part.trim();
    const range = /^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)$/.exec(text);
    const compass = COMPASS.indexOf(text.toUpperCase());
    let degrees = null;
    if (range) {
      const start = Number(range[1]);
      const sweep = (Number(range[2]) - start + 360) % 360;
      degrees = start + sweep / 2;
    } else if (/^\d+(\.\d+)?$/.test(text)) degrees = Number(text);
    else if (compass >= 0) degrees = compass * 22.5;
    if (degrees != null) out.add(Math.round(degrees) % 360);
  }
  return [...out];
}

function inRing(lng, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const MAX_COUNTY_GAP_MILES = 3;
const MILES_PER_DEGREE = 69;

/** Distance to a ring's outline; flat-earth maths is fine over a few miles. */
function milesToRing(lng, lat, ring) {
  const scaleX = Math.cos((lat * Math.PI) / 180);
  let best = Infinity;
  for (let i = 1; i < ring.length; i++) {
    const ax = (ring[i - 1][0] - lng) * scaleX;
    const ay = ring[i - 1][1] - lat;
    const dx = (ring[i][0] - lng) * scaleX - ax;
    const dy = ring[i][1] - lat - ay;
    const t = Math.min(1, Math.max(0, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best * MILES_PER_DEGREE;
}

/** County GeoJSON → function returning the county name for a point, or null. */
export function createCountyLookup(geojson) {
  const counties = geojson.features.map((f) => {
    const polygons = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    const points = polygons.flatMap((p) => p[0]);
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    return {
      name: f.properties.name,
      polygons,
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    };
  });
  return (lat, lng) => {
    const inside = counties.find(
      ({ box, polygons }) =>
        lng >= box[0] &&
        lat >= box[1] &&
        lng <= box[2] &&
        lat <= box[3] &&
        polygons.some(([outer, ...holes]) => inRing(lng, lat, outer) && !holes.some((h) => inRing(lng, lat, h)))
    );
    if (inside) return inside.name;
    // The outlines are simplified, so piers and coastal roads can fall just outside every county.
    let best = { name: null, miles: MAX_COUNTY_GAP_MILES };
    for (const { name, polygons } of counties) {
      for (const [outer] of polygons) {
        const miles = milesToRing(lng, lat, outer);
        if (miles < best.miles) best = { name, miles };
      }
    }
    return best.name;
  };
}

/** Give repeated text an index so each camera row stays small. */
function createIndex() {
  const values = [];
  const positions = new Map();
  return {
    values,
    of(value) {
      if (!value) return -1;
      if (!positions.has(value)) positions.set(value, values.push(value) - 1);
      return positions.get(value);
    },
  };
}

/**
 * Overpass response → compact dataset. Each camera is
 * [osmRef, lat, lng, brandIndex, countyIndex, operatorIndex, directions, lastEdited];
 * an index of -1 means the map does not say.
 */
export function buildDataset(overpass, countyOf) {
  const brands = createIndex();
  const counties = createIndex();
  const operators = createIndex();
  const cameras = [];
  for (const el of overpass.elements || []) {
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const tags = el.tags || {};
    cameras.push([
      `${el.type}/${el.id}`,
      Number(lat.toFixed(6)),
      Number(lng.toFixed(6)),
      brands.of(normalizeBrand(tags)),
      counties.of(countyOf(lat, lng)),
      operators.of(String(tags.operator || '').trim()),
      parseDirections(tags.direction ?? tags['camera:direction']),
      String(el.timestamp || '').slice(0, 10) || null,
    ]);
  }
  return {
    region: 'California',
    asOf: overpass.osm3s?.timestamp_osm_base || new Date().toISOString(),
    attribution: '© OpenStreetMap contributors',
    license: 'https://www.openstreetmap.org/copyright',
    brands: brands.values,
    counties: counties.values,
    operators: operators.values,
    cameras,
  };
}

async function fetchOverpass(fetchFn) {
  let lastError;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetchFn(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'DevConnectLabs-AlprMap/1.0',
        },
        body: new URLSearchParams({ data: OVERPASS_QUERY }),
        signal: AbortSignal.timeout(150_000),
      });
      if (!res.ok) throw new Error(`Overpass ${res.status}`);
      const data = await res.json();
      // Overpass reports a timeout as a 200 with a remark and partial or no elements.
      if (data.remark || !data.elements?.length) throw new Error(data.remark || 'Overpass returned no cameras');
      return data;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

/** Download a fresh dataset. Rejects one that is much smaller than `previousCount`. */
export async function downloadDataset({ fetchFn = fetch, previousCount = 0 } = {}) {
  const [overpass, counties] = await Promise.all([
    fetchOverpass(fetchFn),
    fs.readFile(COUNTIES_PATH, 'utf8').then(JSON.parse),
  ]);
  const dataset = buildDataset(overpass, createCountyLookup(counties));
  if (dataset.cameras.length < previousCount * MIN_KEEP_RATIO) {
    throw new Error(`Only ${dataset.cameras.length} cameras downloaded; the current copy has ${previousCount}`);
  }
  return dataset;
}

let current = null;
let refreshing = null;
let lastAttempt = 0;

/** Current dataset. When it is stale, this still answers at once and refreshes for the next caller. */
export async function getAlprCameras({ fetchFn = fetch, now = Date.now() } = {}) {
  if (!current) current = JSON.parse(await fs.readFile(SNAPSHOT_PATH, 'utf8'));
  const stale = now - Date.parse(current.asOf) > REFRESH_AFTER_MS;
  if (stale && !refreshing && now - lastAttempt > RETRY_AFTER_MS) {
    lastAttempt = now;
    refreshing = downloadDataset({ fetchFn, previousCount: current.cameras.length })
      .then((next) => {
        current = next;
        console.log(`📷 ALPR cameras refreshed: ${next.cameras.length} in ${next.region}`);
      })
      .catch((err) => console.warn('⚠️  ALPR camera refresh failed, keeping the current copy:', err.message))
      .finally(() => {
        refreshing = null;
      });
  }
  return current;
}

/** Resolves when any background refresh has finished. */
export function waitForAlprRefresh() {
  return refreshing || Promise.resolve();
}

export function resetAlprCamerasForTests() {
  current = null;
  refreshing = null;
  lastAttempt = 0;
}

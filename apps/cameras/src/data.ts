export type Camera = {
  /** OpenStreetMap object, e.g. "node/123". */
  ref: string;
  lat: number;
  lng: number;
  brand: string;
  county: string;
  operator: string;
  directions: number[];
  edited: string | null;
};

export type CameraData = { asOf: string; cameras: Camera[] };

export type Place = { lat: number; lng: number; label: string };

type CameraRow = [string, number, number, number, number, number, number[], string | null];

/** Unpack the compact rows described in services/alpr-cameras.service.js. */
export async function loadCameras(signal: AbortSignal): Promise<CameraData> {
  const res = await fetch('/api/alpr-cameras/ca', { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return {
    asOf: data.asOf,
    cameras: (data.cameras as CameraRow[]).map(([ref, lat, lng, brand, county, operator, directions, edited]) => ({
      ref,
      lat,
      lng,
      brand: data.brands[brand],
      county: data.counties[county] ?? '',
      operator: data.operators[operator] ?? '',
      directions,
      edited,
    })),
  };
}

/** The address lookup matches a bare ZIP Code to an unrelated street, so those use Census centers. */
async function findZip(zip: string): Promise<Place> {
  const { default: centers } = await import('./ca-zips.json');
  const center = (centers as unknown as Record<string, [number, number] | undefined>)[zip];
  if (!center) throw new Error(`${zip} is not a California ZIP Code we can place on the map. Try a street and city.`);
  return { lat: center[0], lng: center[1], label: `the center of ZIP Code ${zip}` };
}

export async function findAddress(query: string): Promise<Place> {
  const zip = /^(?:ca(?:lifornia)?\s+)?(\d{5})(?:-\d{4})?$/i.exec(query)?.[1];
  if (zip) return findZip(zip);
  const q = /\b(ca|california)\b/i.test(query) ? `${query}, USA` : `${query}, California, USA`;
  const res = await fetch(`/api/disasters/geocode-address?q=${encodeURIComponent(q)}`);
  if (res.status !== 404 && !res.ok) throw new Error('Address search is unavailable right now. Try again in a minute.');
  const data = res.ok ? await res.json() : null;
  // An unknown address can come back as the middle of the state.
  if (!data || /^California, (United States|USA)/i.test(data.label)) {
    throw new Error('That address was not found. Try adding the city or ZIP Code.');
  }
  return { lat: data.latitude, lng: data.longitude, label: data.label };
}

export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 7917.5 * Math.asin(Math.sqrt(h));
}

/** [name, count] pairs, largest first. */
export function countBy(cameras: Camera[], key: 'brand' | 'county'): [string, number][] {
  const counts = new Map<string, number>();
  for (const c of cameras) counts.set(c[key], (counts.get(c[key]) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

const COMPASS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];

export function describeDirections(directions: number[]): string {
  if (!directions.length) return 'Direction not recorded';
  if (directions.length > 4) return `Faces ${directions.length} directions`;
  return `Faces ${[...new Set(directions.map((d) => COMPASS[Math.round(d / 45) % 8]))].join(' and ')}`;
}

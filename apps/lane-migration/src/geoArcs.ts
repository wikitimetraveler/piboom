/**
 * Development work by David Lane
 */
export type LngLat = [number, number];

/**
 * Generate a smooth quadratic Bezier arc between two points for GeoJSON LineStrings.
 */
export function buildCurvedArc(
  fromLng: number,
  fromLat: number,
  toLng: number,
  toLat: number,
  steps = 28,
): LngLat[] {
  const dx = toLng - fromLng;
  const dy = toLat - fromLat;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.0001) {
    return [
      [fromLng, fromLat],
      [toLng, toLat],
    ];
  }

  // Slight perpendicular curve; bow northward on transatlantic/long east-west arcs
  const curveScale = Math.min(0.24, Math.max(0.11, 0.22 - dist * 0.001));
  let nx = -dy / dist;
  let ny = dx / dist;
  if (Math.abs(dx) > Math.abs(dy) && ny < 0) {
    nx = -nx;
    ny = -ny;
  }

  const offset = dist * curveScale;
  const cx = (fromLng + toLng) / 2 + nx * offset;
  const cy = (fromLat + toLat) / 2 + ny * offset;

  const coords: LngLat[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const inv = 1 - t;
    const lng = inv * inv * fromLng + 2 * inv * t * cx + t * t * toLng;
    const lat = inv * inv * fromLat + 2 * inv * t * cy + t * t * toLat;
    coords.push([lng, lat]);
  }
  return coords;
}

/**
 * Sample a point at normalized fraction t in [0, 1] along a polyline.
 */
export function sampleArcPoint(coords: LngLat[], t: number): LngLat {
  if (coords.length === 0) return [0, 0];
  if (coords.length === 1) return coords[0];
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (coords.length - 1);
  const idx = Math.floor(scaled);
  const next = Math.min(coords.length - 1, idx + 1);
  const frac = scaled - idx;
  return [
    coords[idx][0] + (coords[next][0] - coords[idx][0]) * frac,
    coords[idx][1] + (coords[next][1] - coords[idx][1]) * frac,
  ];
}

export function eraColorForYear(year: number | null): string {
  if (year === null) return '#94a3b8';
  if (year < 1700) return '#f0b454'; // Colonial gold
  if (year < 1775) return '#e07a5f'; // Provincial terracotta
  if (year < 1840) return '#56b4e9'; // Early republic cyan
  return '#52c49b'; // Westward frontier emerald
}

export function eraCaptionForYear(year: number): string {
  if (year < 1660) return 'Colonial Arrival & Boston Roots';
  if (year < 1725) return 'NH Seacoast & Hampton Expansion';
  if (year < 1775) return 'Inland NH & Maine Frontier';
  if (year < 1835) return 'Revolutionary & Early Republic';
  return 'Pennsylvania, Midwest & Westward Push';
}

/**
 * Write apps/cameras/src/ca-zips.json: California ZIP Code → [lat, lng] of the area's center.
 * The shared address lookup does not search ZIP Codes, so the camera map uses this instead.
 * Source: U.S. Census Bureau TIGERweb, 2020 ZIP Code Tabulation Areas (public domain).
 * PO-box-only ZIP Codes have no area, so they are not included.
 * Usage: node scripts/tools/build-ca-zip-centers.mjs, then npm run build:cameras
 * Development work by David Lane
 */
import fs from 'node:fs/promises';

const ROOT = new URL('../../', import.meta.url);
const SERVICE =
  'https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/PUMA_TAD_TAZ_UGA_ZCTA/MapServer';

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Census ${res.status}: ${url}`);
  const data = await res.json();
  if (data.error) throw new Error(`Census: ${data.error.message}`);
  return data;
}

const { layers } = await getJson(`${SERVICE}?f=json`);
const layer = layers.find((l) => /2020 Census ZIP Code Tabulation Areas/i.test(l.name));
if (!layer) throw new Error(`No 2020 ZCTA layer in: ${layers.map((l) => l.name).join(', ')}`);

const { counties } = JSON.parse(await fs.readFile(new URL('public/finance/assets/geo/zips/CA.json', ROOT), 'utf8'));
const california = new Set(Object.values(counties).flat().map(([zip]) => zip));

const centers = {};
for (let offset = 0; ; ) {
  const query = new URLSearchParams({
    where: "ZCTA5 LIKE '9%'",
    outFields: 'ZCTA5,INTPTLAT,INTPTLON',
    returnGeometry: 'false',
    orderByFields: 'ZCTA5',
    resultOffset: String(offset),
    f: 'json',
  });
  const page = await getJson(`${SERVICE}/${layer.id}/query?${query}`);
  for (const { attributes: a } of page.features) {
    if (california.has(a.ZCTA5)) centers[a.ZCTA5] = [Number(Number(a.INTPTLAT).toFixed(4)), Number(Number(a.INTPTLON).toFixed(4))];
  }
  offset += page.features.length;
  if (!page.exceededTransferLimit || !page.features.length) break;
}

const count = Object.keys(centers).length;
if (count < 1500) throw new Error(`Only ${count} California ZIP Codes found`);
await fs.writeFile(new URL('apps/cameras/src/ca-zips.json', ROOT), `${JSON.stringify(centers)}\n`);
console.log(`Wrote ${count} ZIP Codes`, { 92708: centers['92708'], 90045: centers['90045'] });

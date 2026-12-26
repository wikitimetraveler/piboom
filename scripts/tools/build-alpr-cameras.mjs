/**
 * Refresh data/alpr/ca.json, the committed snapshot of California license-plate cameras.
 * Usage: npm run build:alpr-cameras
 * Development work by David Lane
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { SNAPSHOT_PATH, downloadDataset } from '../../services/alpr-cameras.service.js';

const previous = await fs.readFile(SNAPSHOT_PATH, 'utf8').then(JSON.parse, () => null);
const dataset = await downloadDataset({ previousCount: previous?.cameras.length });

// One camera per line, so a refresh shows up as a readable diff.
const { cameras, ...header } = dataset;
cameras.sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }));
const json = `${JSON.stringify(header).slice(0, -1)},"cameras":[\n${cameras.map((c) => JSON.stringify(c)).join(',\n')}\n]}\n`;

await fs.mkdir(path.dirname(SNAPSHOT_PATH), { recursive: true });
await fs.writeFile(SNAPSHOT_PATH, json);

const byBrand = {};
for (const c of cameras) byBrand[dataset.brands[c[3]]] = (byBrand[dataset.brands[c[3]]] || 0) + 1;
console.log(`Wrote ${cameras.length} cameras (was ${previous?.cameras.length ?? 0}), ${(json.length / 1e6).toFixed(2)} MB`);
console.log('By brand:', byBrand);
console.log('No county match:', cameras.filter((c) => c[4] === -1).length);

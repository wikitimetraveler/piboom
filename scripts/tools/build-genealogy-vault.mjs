/**
 * Builds the Genealogy section of the Obsidian vault from Postgres (lane_person,
 * lane_relationship, lane_dataset) or data/laneData.json + data/lane*.json.
 *
 *   npm run build:genealogy-vault               sync all people, places, indexes, bases, and canvas
 *   npm run build:genealogy-vault -- --from-json  read directly from data/*.json (skip Postgres)
 *   npm run build:genealogy-vault -- --dry-run    report only, write nothing
 *
 * In person notes that already exist, only sync-owned frontmatter keys and sync-owned "##"
 * sections are updated, so "## Research Notes" and anything else you write stay intact.
 * Development work by David Lane
 */
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import {
  buildFamilyAdjacency,
  buildFounderCanvas,
  buildFrontmatter,
  buildPersonNoteNames,
  escapeMarkdown,
  formatLifespan,
  genFolderName,
  noteName,
  parseYear,
  personWikilink,
  renderPersonNote,
} from '../../lib/genealogy-vault-notes.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA_DIR = path.join(ROOT, 'data');
const DOCS_DIR = path.join(ROOT, 'docs');
const MIN_PLACE_PEOPLE = 5;

const hasFlag = (name) =>
  process.argv.includes(`--${name}`) || process.env[`npm_config_${name.replace(/-/g, '_')}`] === 'true';
const DRY_RUN = hasFlag('dry-run');
const FROM_JSON = hasFlag('from-json');

const vaultDir = (process.env.OBSIDIAN_VAULT_DIR || '').trim();
if (!vaultDir) throw new Error('OBSIDIAN_VAULT_DIR is not set');
await fs.access(vaultDir);

const stats = { created: 0, updated: 0, unchanged: 0 };

async function readIfExists(file) {
  try {
    return await fs.readFile(file, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

async function save(relPath, content) {
  const file = path.join(vaultDir, ...relPath.split('/'));
  const normalized = content.replace(/\r\n/g, '\n');
  const before = await readIfExists(file);
  if (before !== null && before.replace(/\r\n/g, '\n') === normalized) {
    stats.unchanged += 1;
    return;
  }
  stats[before === null ? 'created' : 'updated'] += 1;
  if (DRY_RUN) return;
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, normalized, 'utf8');
}

async function readJsonFile(fileName) {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, fileName), 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function loadFromPostgres() {
  if (!process.env.DATABASE_URL) return null;
  const local = /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL);
  const client = new pg.Client({
    connectionString: process.env.DATABASE_URL,
    ssl: local ? false : { rejectUnauthorized: false },
    connectionTimeoutMillis: 4000,
  });
  await client.connect();
  try {
    await client.query('SET default_transaction_read_only = on');
    const persons = await client.query('SELECT payload FROM lane_person ORDER BY person_id');
    const rels = await client.query('SELECT payload FROM lane_relationship');
    const dsRows = await client.query(
      `SELECT dataset_key, payload FROM lane_dataset
       WHERE dataset_key = ANY($1)`,
      [[
        'lane-major-achievers',
        'lane-trading-cards-first-edition',
        'lane-pdf-person-portraits',
        'lane-war-battles',
        'lane-historians',
        'lane-museum-content',
      ]]
    );
    const datasets = {};
    for (const row of dsRows.rows) datasets[row.dataset_key] = row.payload;
    if (!persons.rows.length) return null;
    return {
      source: 'postgres',
      nodes: persons.rows.map((r) => r.payload).filter(Boolean),
      links: rels.rows.map((r) => r.payload).filter(Boolean),
      datasets,
    };
  } finally {
    await client.end();
  }
}

async function loadFromFilesystem() {
  const laneData = await readJsonFile('laneData.json');
  if (!laneData || !Array.isArray(laneData.nodes)) {
    throw new Error('data/laneData.json not found or invalid');
  }
  const datasets = {
    'lane-major-achievers': await readJsonFile('lane-major-achievers.json'),
    'lane-trading-cards-first-edition': await readJsonFile('lane-trading-cards-first-edition.json'),
    'lane-pdf-person-portraits': await readJsonFile('lane-pdf-person-portraits.json'),
    'lane-war-battles': await readJsonFile('lane-war-battles.json'),
    'lane-historians': await readJsonFile('lane-historians.json'),
    'lane-museum-content': await readJsonFile('lane-museum-content.json'),
  };
  return {
    source: 'json',
    nodes: laneData.nodes,
    links: laneData.links || [],
    datasets,
  };
}

async function loadData() {
  if (!FROM_JSON && process.env.DATABASE_URL) {
    try {
      const pgData = await loadFromPostgres();
      if (pgData) return pgData;
    } catch (err) {
      console.warn(`Postgres unavailable (${err.message}); falling back to data/*.json.`);
    }
  }
  return loadFromFilesystem();
}

function buildPlaceIndex(nodes) {
  const places = new Map();
  const add = (rawPlace, role, id) => {
    const clean = String(rawPlace || '').trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (!places.has(key)) places.set(key, { name: clean, born: [], died: [], buried: [], ids: new Set() });
    const entry = places.get(key);
    entry[role].push(id);
    entry.ids.add(id);
  };
  for (const n of nodes) {
    add(n.born, 'born', n.id);
    add(n.deathPlace, 'died', n.id);
    add(n.burial, 'buried', n.id);
  }

  const placeLinks = new Map();
  const usedNoteNames = new Set();
  const topPlaces = [...places.values()]
    .filter((p) => p.ids.size >= MIN_PLACE_PEOPLE)
    .sort((a, b) => b.ids.size - a.ids.size || a.name.localeCompare(b.name));

  for (const p of topPlaces) {
    let base = noteName(p.name) || 'Place';
    let suffix = 2;
    while (usedNoteNames.has(base.toLowerCase())) {
      base = `${noteName(p.name)} (${suffix})`;
      suffix += 1;
    }
    usedNoteNames.add(base.toLowerCase());
    p.noteBase = base;
    placeLinks.set(p.name.toLowerCase(), base);
  }

  return { topPlaces, placeLinks };
}

const data = await loadData();
const { nodes, links, datasets } = data;
const nodesById = new Map(nodes.map((n) => [Number(n.id), n]));
const nameMap = buildPersonNoteNames(nodes);
const adjMap = buildFamilyAdjacency(nodes, links);

const achieversDoc = datasets['lane-major-achievers'] || { achievers: [] };
const cardsDoc = datasets['lane-trading-cards-first-edition'] || { cards: [] };
const portraitsDoc = datasets['lane-pdf-person-portraits'] || { portraits: [] };
const battlesDoc = datasets['lane-war-battles'] || { battles: [] };
const historiansDoc = datasets['lane-historians'] || { figures: [] };

const achieverByPersonId = new Map();
for (const a of achieversDoc.achievers || []) {
  if (a.personId != null) achieverByPersonId.set(Number(a.personId), a);
}
const cardByPersonId = new Map();
for (const c of cardsDoc.cards || []) {
  if (c.personId != null) cardByPersonId.set(Number(c.personId), c);
}
const portraitByPersonId = new Map();
for (const p of portraitsDoc.portraits || []) {
  if (p.personId != null) portraitByPersonId.set(Number(p.personId), p);
}

const { topPlaces, placeLinks } = buildPlaceIndex(nodes);

// 1. Person notes
for (const node of nodes) {
  const info = nameMap.get(node.id);
  const existing = await readIfExists(path.join(vaultDir, ...info.relPath.split('/')));
  const content = renderPersonNote({
    node,
    adj: adjMap.get(node.id),
    nameMap,
    nodesById,
    existingContent: existing,
    extras: {
      achiever: achieverByPersonId.get(Number(node.id)) || null,
      tradingCard: cardByPersonId.get(Number(node.id)) || null,
      portrait: portraitByPersonId.get(Number(node.id)) || null,
    },
    placeLinks,
  });
  await save(info.relPath, content);
}

// 2. Place notes (>= 5 people)
for (const place of topPlaces) {
  const sortIds = (ids) =>
    [...new Set(ids)].sort((a, b) => (parseYear(nodesById.get(a)?.birthYear) ?? 9999) - (parseYear(nodesById.get(b)?.birthYear) ?? 9999));

  const bornIds = sortIds(place.born);
  const diedIds = sortIds(place.died);
  const buriedIds = sortIds(place.buried);

  const lines = [
    buildFrontmatter(
      {
        type: 'place',
        place: place.name,
        people_count: place.ids.size,
      },
      ['genealogy', 'place']
    ),
    `# ${escapeMarkdown(place.name)}`,
    '',
    `Connected to **${place.ids.size}** people in the Lane genealogy graph.`,
    '',
  ];
  if (bornIds.length) {
    lines.push(`## Born Here (${bornIds.length})`, ...bornIds.map((id) => `- ${personWikilink(id, nameMap, nodesById)}`), '');
  }
  if (diedIds.length) {
    lines.push(`## Died Here (${diedIds.length})`, ...diedIds.map((id) => `- ${personWikilink(id, nameMap, nodesById)}`), '');
  }
  if (buriedIds.length) {
    lines.push(`## Buried Here (${buriedIds.length})`, ...buriedIds.map((id) => `- ${personWikilink(id, nameMap, nodesById)}`), '');
  }
  await save(`Genealogy/Places/${place.noteBase}.md`, `${lines.join('\n')}`);
}

// 3. Generations Index
const genGroups = new Map();
for (const n of nodes) {
  const folder = genFolderName(n.generation);
  if (!genGroups.has(folder)) genGroups.set(folder, []);
  genGroups.get(folder).push(n);
}
const genOrder = [...genGroups.keys()].sort((a, b) => a.localeCompare(b));
const genLines = [
  buildFrontmatter({ type: 'index', domain: 'genealogy', total_people: nodes.length }, ['genealogy', 'index']),
  '# Generations Index',
  '',
  `Breakdown of **${nodes.length}** people across **${genOrder.length}** generation folders in \`Genealogy/People/\`.`,
  '',
  '| Generation | People | Highlights |',
  '|---|---:|---|',
];
for (const folder of genOrder) {
  const group = genGroups.get(folder);
  const featured = group
    .filter((n) => achieverByPersonId.has(Number(n.id)) || cardByPersonId.has(Number(n.id)) || (adjMap.get(n.id)?.children.length || 0) >= 4)
    .slice(0, 4);
  const sample = featured.length ? featured : group.slice(0, 3);
  const linksText = sample.map((n) => personWikilink(n.id, nameMap, nodesById)).join(' · ');
  genLines.push(`| \`${folder}\` | ${group.length} | ${linksText} |`);
}
await save('Genealogy/Generations-Index.md', `${genLines.join('\n')}\n`);

// 4. Major Achievers
const achieverLines = [
  buildFrontmatter(
    { type: 'index', domain: 'genealogy', count: (achieversDoc.achievers || []).length },
    ['genealogy', 'achievers']
  ),
  '# Major Achievers in the Lane Genealogy',
  '',
  escapeMarkdown(achieversDoc.methodology || 'Notable scholars, scientists, clergymen, public servants, and compilers.'),
  '',
];
for (const a of achieversDoc.achievers || []) {
  const personRef = a.personId != null && nameMap.has(Number(a.personId))
    ? personWikilink(Number(a.personId), nameMap, nodesById)
    : `*(not linked in graph)*`;
  achieverLines.push(
    `## ${escapeMarkdown(a.displayName)}`,
    `- **Graph Person:** ${personRef}`,
    `- **Tier:** ${a.tier || '—'} · **Era:** ${escapeMarkdown(a.eraLabel || '')}`,
    `- **Branch:** ${escapeMarkdown(a.branch || '')}`,
    `- **Summary:** ${escapeMarkdown(a.achievementSummary || '')}`,
    ''
  );
}
await save('Genealogy/Major-Achievers.md', `${achieverLines.join('\n')}`);

// 5. Trading Cards
const cardLines = [
  buildFrontmatter(
    { type: 'index', domain: 'genealogy', count: (cardsDoc.cards || []).length },
    ['genealogy', 'trading-cards']
  ),
  '# Lane Family Trading Cards (First Edition)',
  '',
];
for (const c of cardsDoc.cards || []) {
  const personRef = c.personId != null && nameMap.has(Number(c.personId))
    ? personWikilink(Number(c.personId), nameMap, nodesById)
    : null;
  cardLines.push(`## ${escapeMarkdown(c.title || c.cardId)}`);
  if (personRef) cardLines.push(`- **Person:** ${personRef}`);
  cardLines.push(`- **Era:** ${escapeMarkdown(c.era || '')} · **Branch:** ${escapeMarkdown(c.branch || '')}`);
  if (c.summary) cardLines.push(`- **Summary:** ${escapeMarkdown(c.summary)}`);
  for (const fact of c.facts || []) cardLines.push(`  - ${escapeMarkdown(fact)}`);
  cardLines.push('');
}
await save('Genealogy/Trading-Cards.md', `${cardLines.join('\n')}`);

// 6. Historians & Sources
const histLines = [
  buildFrontmatter({ type: 'index', domain: 'genealogy' }, ['genealogy', 'historians']),
  `# ${escapeMarkdown(historiansDoc.title || 'Lane Family Historians & Sources')}`,
  '',
  escapeMarkdown(historiansDoc.subtitle || ''),
  '',
  '## Compilers & Committee',
];
for (const fig of historiansDoc.figures || []) {
  histLines.push(`- **${escapeMarkdown(fig.name || fig.title || '')}** (${escapeMarkdown(fig.dates || fig.years || '')}) — ${escapeMarkdown(fig.role || fig.summary || '')}`);
}
histLines.push('', '## Publication Timeline');
for (const t of historiansDoc.timeline || []) {
  histLines.push(`- **${escapeMarkdown(t.year || '')}:** ${escapeMarkdown(t.label || t.event || '')}`);
}
await save('Genealogy/Historians-And-Sources.md', `${histLines.join('\n')}\n`);

// 7. War Battles
const battleLines = [
  buildFrontmatter({ type: 'index', domain: 'genealogy', count: (battlesDoc.battles || []).length }, ['genealogy', 'military-service']),
  '# Colonial & American War Battles',
  '',
  'Key engagements referenced across the Lane military service records.',
  '',
];
for (const b of battlesDoc.battles || []) {
  battleLines.push(
    `## ${escapeMarkdown(b.title || b.id)}`,
    `- **War:** \`${b.warSlug || ''}\` · **When:** ${escapeMarkdown(b.approxWhen || '')}`,
    `- **Summary:** ${escapeMarkdown(b.summary || '')}`,
    ''
  );
}
await save('Genealogy/War-Battles.md', `${battleLines.join('\n')}`);

// 8. Obsidian Bases (.base)
await save(
  'Genealogy/Genealogy-People.base',
  `filters:
  and:
    - file.inFolder("Genealogy/People")
views:
  - type: table
    name: All People
    order:
      - file.name
      - generation
      - gender
      - birth_year
      - death_year
      - born
      - genealogy_code
      - achiever
`
);

await save(
  'Genealogy/Genealogy-Achievers.base',
  `filters:
  and:
    - file.inFolder("Genealogy/People")
    - achiever == true
views:
  - type: table
    name: Major Achievers
    order:
      - file.name
      - generation
      - birth_year
      - death_year
      - born
`
);

// 9. Founder & Achiever JSON Canvas
const seedIds = [
  ...[...achieverByPersonId.keys()],
  ...[...cardByPersonId.keys()],
  0, 1, 4, 6,
];
await save(
  'Genealogy/Lane-Founder-Lines.canvas',
  buildFounderCanvas({ nodes, links, nameMap, seedIds })
);

// 10. Copy schema docs into Genealogy/Docs/
for (const docName of ['LANE_FAMILY_TREE_SCHEMA.md', 'LANE_POSTGRES_GRAPH.md']) {
  try {
    const docText = await fs.readFile(path.join(DOCS_DIR, docName), 'utf8');
    await save(`Genealogy/Docs/${docName}`, docText);
  } catch {
    // ignore if missing
  }
}

// 11. Template-Person.md
await save(
  'Templates/Template-Person.md',
  `---
type: "person"
person_id: ""
name: ""
generation: ""
gender: "U"
birth_year: ""
death_year: ""
born: ""
death_place: ""
burial: ""
genealogy_code: ""
achiever: false
trading_card: false
has_portrait: false
tags:
  - "genealogy"
  - "person"
---
# {{title}}

## Family
- **Father:** 
- **Mother:** 
- **Spouse:** 
- **Children:** 

## Life & Places
- **Born:** 
- **Died:** 
- **Burial:** 

## Biography & Source Notes
- 

## Research Notes
- 
`
);

// 12. Genealogy-MOC.md
const topPlaceLinks = topPlaces.slice(0, 12).map((p) => `- [[${p.noteBase}|${escapeMarkdown(p.name)}]] (${p.ids.size} people)`);
const relCounts = links.reduce((acc, l) => {
  acc[l.relation] = (acc[l.relation] || 0) + 1;
  return acc;
}, {});

const mocContent = [
  buildFrontmatter({ type: 'moc', domain: 'genealogy' }, ['moc', 'genealogy']),
  '# Lane Family & Genealogy',
  '',
  `Mirrors the DevConnect Labs Lane genealogy graph (\`data/laneData.json\` & Postgres \`lane_person\` / \`lane_relationship\`).`,
  '',
  `- **Source:** \`${data.source}\``,
  `- **Counts:** ${nodes.length} people · ${links.length} relationships (${relCounts.father || 0} father · ${relCounts.mother || 0} mother · ${relCounts.spouse || 0} spouse) · ${topPlaces.length} place notes`,
  `- **Sortable tables:** [[Genealogy-People.base|All People]] · [[Genealogy-Achievers.base|Major Achievers]]`,
  `- **Visual tree:** [[Lane-Founder-Lines.canvas|Founder & Achiever Canvas]]`,
  '',
  '## Indexes & Exhibits',
  '- [[Generations-Index]] — Generation 0 through Generation 10 breakdown',
  '- [[Major-Achievers]] — Notable scholars, scientists, and public figures',
  '- [[Trading-Cards]] — First-edition Lane family trading cards',
  '- [[Historians-And-Sources]] — Rev. Jacob Chapman, Rev. James Hill Fitts, and *Lane Genealogies* Vols. I–III',
  '- [[War-Battles]] — Colonial and American war engagements',
  '',
  '## Top Places',
  ...topPlaceLinks,
  '',
  '## Docs',
  '- [[LANE_FAMILY_TREE_SCHEMA]]',
  '- [[LANE_POSTGRES_GRAPH]]',
  '',
  '## Back to Home',
  '- [[00-Home]]',
  '',
].join('\n');
await save('Genealogy/Genealogy-MOC.md', mocContent);

// 13. Update 00-Home.md if present
const homePath = path.join(vaultDir, '00-Home.md');
const homeBefore = await readIfExists(homePath);
if (homeBefore) {
  let homeNext = homeBefore.replace(/\r\n/g, '\n');
  const mocLine = `5. **[[Genealogy-MOC|Lane Family & Genealogy]]** — ${nodes.length.toLocaleString('en-US')} people · ${links.length.toLocaleString('en-US')} relationships · [[Genealogy-People.base|People Table]] · [[Lane-Founder-Lines.canvas|Founder Tree]]`;
  if (!homeNext.includes('[[Genealogy-MOC')) {
    homeNext = homeNext.replace(
      /(4\.\s+\*\*\[\[Architecture-MOC[^\n]*\n)/,
      `$1${mocLine}\n`
    );
  }
  if (!homeNext.includes('[[Template-Person]]')) {
    homeNext = homeNext.replace(
      /(- \[\[Template-Service\]\]\n)/,
      `$1- [[Template-Person]]\n`
    );
  }
  homeNext = homeNext.replace(/- \*\*Lane Family & Genealogy\*\* \(`data\/laneData\.json`\)\n/, '');
  await save('00-Home.md', homeNext);
}

console.log(
  `Genealogy vault (${data.source}): ${stats.created} created, ${stats.updated} updated, ${stats.unchanged} unchanged${DRY_RUN ? ' (dry-run)' : ''}`
);

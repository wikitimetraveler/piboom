/**
 * Pure helpers for the Obsidian Genealogy vault sync (scripts/tools/build-genealogy-vault.mjs):
 * collision-free person note naming, family graph adjacency, frontmatter/section upserts,
 * place indexing, and JSON Canvas family tree generation.
 * Development work by David Lane
 */
import {
  buildFrontmatter,
  escapeMarkdown,
  noteName,
  parseYear,
  setFrontmatterKey,
  upsertSection,
} from './music-vault-notes.js';

export { buildFrontmatter, escapeMarkdown, noteName, parseYear, setFrontmatterKey, upsertSection };

export const PERSON_SYNC_SECTIONS = [
  'Family',
  'Life & Places',
  'Occupations & Service',
  'Exhibits & Artifacts',
  'Biography & Source Notes',
];

export function genFolderName(generation) {
  if (generation !== null && generation !== undefined && generation !== '' && Number.isFinite(Number(generation))) {
    return `Gen-${String(Number(generation)).padStart(2, '0')}`;
  }
  return 'Gen-Unknown';
}

export function formatLifespan(node) {
  const b = node?.birthYear !== null && node?.birthYear !== undefined && String(node.birthYear).trim() !== ''
    ? String(node.birthYear).trim()
    : '';
  const d = node?.deathYear !== null && node?.deathYear !== undefined && String(node.deathYear).trim() !== ''
    ? String(node.deathYear).trim()
    : '';
  if (b && d) return `${b}-${d}`;
  if (b) return `b. ${b}`;
  if (d) return `d. ${d}`;
  return '';
}

/**
 * Assigns a unique, Windows-safe, wikilink-safe noteBase and vault-relative path
 * to every person node in laneData.
 */
export function buildPersonNoteNames(nodes) {
  const sorted = [...(nodes || [])].sort((a, b) => Number(a.id) - Number(b.id));
  const baseCounts = new Map();
  const baseOf = new Map();

  for (const node of sorted) {
    const rawName = String(node.name || '').trim() || `Person ${node.id}`;
    const clean = noteName(rawName) || `Person ${node.id}`;
    baseOf.set(node.id, clean);
    const key = clean.toLowerCase();
    baseCounts.set(key, (baseCounts.get(key) || 0) + 1);
  }

  const usedLower = new Set();
  const result = new Map();

  for (const node of sorted) {
    const clean = baseOf.get(node.id);
    const displayName = String(node.name || '').trim() || `Person ${node.id}`;
    const genFolder = genFolderName(node.generation);
    let candidate = clean;

    if ((baseCounts.get(clean.toLowerCase()) || 0) > 1) {
      const life = noteName(formatLifespan(node));
      const withLife = life ? `${clean} (${life})` : '';
      if (withLife && !usedLower.has(withLife.toLowerCase())) {
        candidate = withLife;
      } else {
        candidate = `${clean} (#${node.id})`;
      }
    }

    if (usedLower.has(candidate.toLowerCase())) {
      candidate = `${clean} (#${node.id})`;
    }
    let suffix = 2;
    while (usedLower.has(candidate.toLowerCase())) {
      candidate = `${clean} (#${node.id}-${suffix})`;
      suffix += 1;
    }

    usedLower.add(candidate.toLowerCase());
    result.set(node.id, {
      id: node.id,
      displayName,
      noteBase: candidate,
      genFolder,
      relPath: `Genealogy/People/${genFolder}/${candidate}.md`,
    });
  }

  return result;
}

/**
 * Builds directed & derived family adjacency for every person id:
 * father, mother, spouses, children, siblings, associated.
 */
export function buildFamilyAdjacency(nodes, links) {
  const byId = new Map((nodes || []).map((n) => [Number(n.id), n]));
  const adj = new Map();

  const ensure = (id) => {
    if (!adj.has(id)) {
      adj.set(id, {
        father: null,
        mother: null,
        spouses: new Set(),
        children: new Set(),
        associated: new Set(),
        siblings: new Set(),
      });
    }
    return adj.get(id);
  };

  for (const n of nodes || []) ensure(Number(n.id));

  for (const link of links || []) {
    const src = Number(link.source);
    const tgt = Number(link.target);
    const rel = String(link.relation || '').trim().toLowerCase();
    if (!byId.has(src) || !byId.has(tgt) || src === tgt) continue;

    if (rel === 'father') {
      ensure(src).father = tgt;
      ensure(tgt).children.add(src);
    } else if (rel === 'mother') {
      ensure(src).mother = tgt;
      ensure(tgt).children.add(src);
    } else if (rel === 'spouse') {
      ensure(src).spouses.add(tgt);
      ensure(tgt).spouses.add(src);
    } else if (rel === 'associated') {
      ensure(src).associated.add(tgt);
      ensure(tgt).associated.add(src);
    }
  }

  // Derive siblings (shared father or mother)
  for (const [id, entry] of adj) {
    const parents = [entry.father, entry.mother].filter((p) => p !== null);
    for (const pId of parents) {
      const parentEntry = adj.get(pId);
      if (!parentEntry) continue;
      for (const childId of parentEntry.children) {
        if (childId !== id) entry.siblings.add(childId);
      }
    }
  }

  const sortIds = (set) =>
    [...set].sort((a, b) => {
      const na = byId.get(a);
      const nb = byId.get(b);
      const ya = parseYear(na?.birthYear) ?? 9999;
      const yb = parseYear(nb?.birthYear) ?? 9999;
      if (ya !== yb) return ya - yb;
      return String(na?.name || '').localeCompare(String(nb?.name || ''));
    });

  const out = new Map();
  for (const [id, entry] of adj) {
    out.set(id, {
      father: entry.father,
      mother: entry.mother,
      spouses: sortIds(entry.spouses),
      children: sortIds(entry.children),
      siblings: sortIds(entry.siblings),
      associated: sortIds(entry.associated),
    });
  }
  return out;
}

export function personWikilink(id, nameMap, nodesById) {
  const info = nameMap.get(id);
  if (!info) return `Person #${id}`;
  const label = info.noteBase === info.displayName
    ? `[[${info.noteBase}]]`
    : `[[${info.noteBase}|${escapeMarkdown(info.displayName)}]]`;
  const node = nodesById?.get(id);
  const life = node ? formatLifespan(node) : '';
  return life ? `${label} (${life})` : label;
}

export function extractOccupations(node) {
  const list = Array.isArray(node?.occupation) ? node.occupation : [];
  const jobs = [];
  const government = [];
  const service = [];
  const notes = [];

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    if (item.job) jobs.push(String(item.job).trim());
    if (item.government) government.push(String(item.government).trim());
    if (item.text) notes.push(String(item.text).trim());
    if (Array.isArray(item.service)) {
      for (const s of item.service) {
        if (!s || typeof s !== 'object') continue;
        const war = s.war ? String(s.war).trim() : '';
        const txt = s.text ? String(s.text).trim() : '';
        if (war || txt) service.push({ war, text: txt });
      }
    }
  }
  return { jobs, government, service, notes };
}

/**
 * Renders or sync-updates a single person markdown note.
 * Preserves any user-written sections (like "## Research Notes").
 */
export function renderPersonNote({
  node,
  adj,
  nameMap,
  nodesById,
  existingContent = null,
  extras = {},
  placeLinks = new Map(),
}) {
  const info = nameMap.get(node.id);
  const displayName = info.displayName;
  const genNum = node.generation !== null && node.generation !== undefined && node.generation !== ''
    ? Number(node.generation)
    : null;
  const birthYearNum = parseYear(node.birthYear);
  const deathYearStr = node.deathYear != null && String(node.deathYear).trim() !== ''
    ? String(node.deathYear).trim()
    : '';
  const occ = extractOccupations(node);
  const hasMilitary = occ.service.length > 0;

  const fmFields = {
    type: 'person',
    person_id: Number(node.id),
    name: displayName,
    generation: Number.isFinite(genNum) ? genNum : 'unknown',
    gender: String(node.gender || 'U').trim() || 'U',
    birth_year: birthYearNum ?? '',
    death_year: deathYearStr,
    born: String(node.born || '').trim(),
    death_place: String(node.deathPlace || '').trim(),
    burial: String(node.burial || '').trim(),
    genealogy_code: String(node.genealogyCode || '').trim(),
    achiever: Boolean(extras.achiever),
    trading_card: Boolean(extras.tradingCard),
    has_portrait: Boolean(extras.portrait),
  };

  const tags = [
    'genealogy',
    'person',
    genFolderName(node.generation).toLowerCase(),
    ...(extras.achiever ? ['achiever'] : []),
    ...(hasMilitary ? ['military-service'] : []),
  ];

  // 1. Family section
  const familyLines = [];
  if (adj.father !== null) familyLines.push(`- **Father:** ${personWikilink(adj.father, nameMap, nodesById)}`);
  if (adj.mother !== null) familyLines.push(`- **Mother:** ${personWikilink(adj.mother, nameMap, nodesById)}`);
  if (adj.spouses.length) {
    familyLines.push(`- **Spouse${adj.spouses.length > 1 ? 's' : ''}:** ${adj.spouses.map((id) => personWikilink(id, nameMap, nodesById)).join(', ')}`);
  }
  if (adj.siblings.length) {
    familyLines.push(`- **Siblings (${adj.siblings.length}):**`);
    for (const id of adj.siblings) familyLines.push(`  - ${personWikilink(id, nameMap, nodesById)}`);
  }
  if (adj.children.length) {
    familyLines.push(`- **Children (${adj.children.length}):**`);
    for (const id of adj.children) familyLines.push(`  - ${personWikilink(id, nameMap, nodesById)}`);
  }
  if (adj.associated.length) {
    familyLines.push(`- **Associated:** ${adj.associated.map((id) => personWikilink(id, nameMap, nodesById)).join(', ')}`);
  }
  if (!familyLines.length) familyLines.push('- *No linked family edges in `laneData.json` yet.*');

  // 2. Life & Places section
  const placeRef = (raw) => {
    const clean = String(raw || '').trim();
    if (!clean) return '';
    const note = placeLinks.get(clean.toLowerCase());
    return note ? `[[${note}|${escapeMarkdown(clean)}]]` : escapeMarkdown(clean);
  };
  const lifeLines = [];
  const lifespan = formatLifespan(node);
  if (lifespan) lifeLines.push(`- **Lifespan:** ${lifespan}`);
  if (Number.isFinite(genNum)) lifeLines.push(`- **Generation:** ${genNum}`);
  if (node.born) lifeLines.push(`- **Born:** ${placeRef(node.born)}`);
  if (node.deathPlace) lifeLines.push(`- **Died:** ${placeRef(node.deathPlace)}`);
  if (node.burial) lifeLines.push(`- **Burial:** ${placeRef(node.burial)}`);
  if (node.genealogyCode) lifeLines.push(`- **Genealogy Code:** \`${node.genealogyCode}\``);
  if (!lifeLines.length) lifeLines.push('- *No vital place or date details recorded.*');

  // 3. Occupations & Service
  const occLines = [];
  if (occ.jobs.length) occLines.push(`- **Occupation:** ${occ.jobs.map(escapeMarkdown).join(', ')}`);
  if (occ.government.length) occLines.push(`- **Public Office:** ${occ.government.map(escapeMarkdown).join(', ')}`);
  for (const s of occ.service) {
    occLines.push(`- **Military Service${s.war ? ` (${escapeMarkdown(s.war)})` : ''}:** ${escapeMarkdown(s.text || 'Recorded')}`);
  }
  for (const t of occ.notes) occLines.push(`- ${escapeMarkdown(t)}`);

  // 4. Exhibits & Artifacts
  const exhibitLines = [];
  if (extras.achiever) {
    exhibitLines.push(`- **Major Achiever (Tier ${extras.achiever.tier || '—'}):** ${escapeMarkdown(extras.achiever.achievementSummary || '')} — see [[Major-Achievers]]`);
  }
  if (extras.tradingCard) {
    exhibitLines.push(`- **Trading Card (\`${extras.tradingCard.cardId}\`):** ${escapeMarkdown(extras.tradingCard.summary || '')} — see [[Trading-Cards]]`);
  }
  if (extras.portrait) {
    exhibitLines.push(`- **Book Plate Portrait:** \`${extras.portrait.imageId}\` — ${escapeMarkdown(extras.portrait.notes || 'Lane Genealogies plate')}`);
  }

  // 5. Biography & Source Notes
  const bioText = String(node.text || '').trim();

  if (existingContent) {
    let updated = existingContent.replace(/\r\n/g, '\n');
    for (const [k, v] of Object.entries(fmFields)) {
      updated = setFrontmatterKey(updated, k, v);
    }
    updated = upsertSection(updated, 'Family', familyLines.join('\n'), ['Research Notes']);
    updated = upsertSection(updated, 'Life & Places', lifeLines.join('\n'), ['Research Notes']);
    if (occLines.length) {
      updated = upsertSection(updated, 'Occupations & Service', occLines.join('\n'), ['Biography & Source Notes', 'Research Notes']);
    }
    if (exhibitLines.length) {
      updated = upsertSection(updated, 'Exhibits & Artifacts', exhibitLines.join('\n'), ['Biography & Source Notes', 'Research Notes']);
    }
    if (bioText) {
      updated = upsertSection(updated, 'Biography & Source Notes', bioText, ['Research Notes']);
    }
    return updated;
  }

  const sections = [
    buildFrontmatter(fmFields, tags),
    `# ${escapeMarkdown(displayName)}\n`,
    `## Family\n${familyLines.join('\n')}\n`,
    `## Life & Places\n${lifeLines.join('\n')}\n`,
  ];
  if (occLines.length) sections.push(`## Occupations & Service\n${occLines.join('\n')}\n`);
  if (exhibitLines.length) sections.push(`## Exhibits & Artifacts\n${exhibitLines.join('\n')}\n`);
  if (bioText) sections.push(`## Biography & Source Notes\n${bioText}\n`);
  sections.push(`## Research Notes\n- \n`);

  return `${sections.join('\n').replace(/\s*$/, '')}\n`;
}

/**
 * Builds an Obsidian JSON Canvas highlighting key Lane founder lines & Major Achievers
 * across generations with color-coded relationship edges.
 */
export function buildFounderCanvas({ nodes, links, nameMap, seedIds = [] }) {
  const nodesById = new Map((nodes || []).map((n) => [Number(n.id), n]));
  const selected = new Set();

  for (const id of seedIds) {
    if (nodesById.has(id)) selected.add(id);
  }

  // Expand 1 hop (parents + children + spouses) around seeds, capped at 48 nodes for readability
  const hopQueue = [...selected];
  for (const link of links || []) {
    if (selected.size >= 48) break;
    const s = Number(link.source);
    const t = Number(link.target);
    if (hopQueue.includes(s) && nodesById.has(t)) selected.add(t);
    if (selected.size >= 48) break;
    if (hopQueue.includes(t) && nodesById.has(s)) selected.add(s);
  }

  // Group by generation for clean top-to-bottom rows
  const byGen = new Map();
  for (const id of selected) {
    const n = nodesById.get(id);
    const g = Number.isFinite(Number(n?.generation)) ? Number(n.generation) : 99;
    if (!byGen.has(g)) byGen.set(g, []);
    byGen.get(g).push(n);
  }

  const CARD_W = 240;
  const CARD_H = 72;
  const GAP_X = 40;
  const GAP_Y = 120;

  const canvasNodes = [
    {
      id: 'header-title',
      type: 'text',
      x: 0,
      y: -140,
      width: 560,
      height: 100,
      color: '1',
      text: '# Lane Family Tree — Founders & Achievers\nColor key: **Blue** = Father · **Pink** = Mother · **Gold** = Spouse',
    },
  ];

  const gens = [...byGen.keys()].sort((a, b) => a - b);
  gens.forEach((gen, rowIdx) => {
    const row = byGen.get(gen).sort((a, b) => (parseYear(a.birthYear) ?? 9999) - (parseYear(b.birthYear) ?? 9999));
    const totalW = row.length * CARD_W + Math.max(0, row.length - 1) * GAP_X;
    const startX = -Math.round(totalW / 2);
    const y = rowIdx * (CARD_H + GAP_Y);
    row.forEach((person, colIdx) => {
      const info = nameMap.get(person.id);
      if (!info) return;
      canvasNodes.push({
        id: `person-${person.id}`,
        type: 'file',
        file: info.relPath,
        x: startX + colIdx * (CARD_W + GAP_X),
        y,
        width: CARD_W,
        height: CARD_H,
        color: person.gender === 'F' ? '6' : '5',
      });
    });
  });

  const canvasEdges = [];
  const seenEdge = new Set();
  for (const link of links || []) {
    const s = Number(link.source);
    const t = Number(link.target);
    if (!selected.has(s) || !selected.has(t)) continue;
    const rel = String(link.relation || '').toLowerCase();
    const key = `${s}-${t}-${rel}`;
    if (seenEdge.has(key)) continue;
    seenEdge.add(key);

    const color = rel === 'father' ? '5' : rel === 'mother' ? '6' : rel === 'spouse' ? '3' : '4';
    canvasEdges.push({
      id: `edge-${key}`,
      fromNode: rel === 'father' || rel === 'mother' ? `person-${t}` : `person-${s}`,
      fromSide: rel === 'spouse' ? 'right' : 'bottom',
      toNode: rel === 'father' || rel === 'mother' ? `person-${s}` : `person-${t}`,
      toSide: rel === 'spouse' ? 'left' : 'top',
      color,
      label: rel,
    });
  }

  return `${JSON.stringify({ nodes: canvasNodes, edges: canvasEdges }, null, 2)}\n`;
}

/**
 * Development work by David Lane
 *
 * Pure deterministic 3D coordinate & color engine for the Lane Family Constellation.
 * Zero DOM / Three.js dependencies.
 */
import type {
  ColorMode,
  ConstellationEdge,
  ConstellationGraph,
  ConstellationNode,
  FeaturedAncestor,
  KinshipPreset,
  LayoutMode,
  RawLink,
  RawNode,
  Vec3,
} from './types';

export const MIN_YEAR = 1600;
export const MAX_YEAR = 1910;
export const SUPER_NODE_ID = 3189;

export const FEATURED_ANCESTORS: FeaturedAncestor[] = [
  { id: 4, label: 'William Lane (I)', year: 1625, portraitUrl: '/family/assets/william-e-lane-boston.png' },
  { id: 6, label: 'Samuel Lane', year: 1651, portraitUrl: '/family/assets/samuel-lane.png' },
  { id: 13, label: 'Sarah Dickinson', year: 1672, portraitUrl: '/family/assets/sarah-dickinson-lane.png' },
  { id: 94, label: 'Jonathan Homer Lane', year: 1819, portraitUrl: '/family/assets/jonathan-homer-lane.png' },
  { id: 1024, label: 'Aaron G. Lane', year: 1817, portraitUrl: '/family/assets/aaron-g-lane.png' },
  { id: 2230, label: 'George G. Lane', year: 1816, portraitUrl: '/family/assets/was-he-an-idiot/reader.png' },
];

export const KINSHIP_PRESETS: KinshipPreset[] = [
  { id: 'wm-jh', label: 'William I → Jonathan Homer', fromId: 4, toId: 94 },
  { id: 'wm-aaron', label: 'William I → Aaron G.', fromId: 4, toId: 1024 },
  { id: 'wm-joshua', label: 'William I → Joshua (1724)', fromId: 4, toId: 60 },
  { id: 'wm-sarah', label: 'William I → Sarah Dickinson', fromId: 4, toId: 13 },
];

export const EDGE_COLORS: Record<string, [number, number, number]> = {
  father: hexToRgb('#4ec9f5'),
  mother: hexToRgb('#f27aa8'),
  spouse: hexToRgb('#f0b454'),
  associated: hexToRgb('#94a3b8'),
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const CENTURY_COLORS = {
  c1600: hexToRgb('#f0b454'),
  c1700: hexToRgb('#e07a5f'),
  c1800: hexToRgb('#56b4e9'),
  c1900: hexToRgb('#52c49b'),
  unknown: hexToRgb('#8d99ae'),
};

const GENDER_COLORS = {
  M: hexToRgb('#56b4e9'),
  F: hexToRgb('#f27aa8'),
  U: hexToRgb('#caa56c'),
};

const GEN_STOPS: Array<[number, number, number]> = [
  hexToRgb('#f0b454'), // 0 gold
  hexToRgb('#e8944f'), // 1-2 amber
  hexToRgb('#e07a5f'), // 3 coral
  hexToRgb('#d17c9f'), // 4-5 rose
  hexToRgb('#9c7bd1'), // 6 violet
  hexToRgb('#56b4e9'), // 7-8 cyan
  hexToRgb('#52c49b'), // 9-10 emerald
];

function hash01(seed: number, salt = 0): number {
  let x = (seed * 374761393 + salt * 668265263) | 0;
  x = ((x ^ (x >> 13)) * 1274126177) | 0;
  x = x ^ (x >> 16);
  return ((x >>> 0) % 100000) / 100000;
}

function parseYear(raw: number | string | undefined): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const y = Math.floor(raw);
    return y >= MIN_YEAR && y <= MAX_YEAR ? y : null;
  }
  const m = String(raw).match(/\b(1[6-9]\d{2})\b/);
  if (!m) return null;
  const y = Number(m[1]);
  return y >= MIN_YEAR && y <= MAX_YEAR ? y : null;
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function generationColor(gen: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(10, gen));
  const scaled = (clamped / 10) * (GEN_STOPS.length - 1);
  const idx = Math.floor(scaled);
  const next = Math.min(GEN_STOPS.length - 1, idx + 1);
  return lerpRgb(GEN_STOPS[idx], GEN_STOPS[next], scaled - idx);
}

function centuryColor(year: number, estimated: boolean): [number, number, number] {
  if (estimated) return CENTURY_COLORS.unknown;
  if (year < 1700) return CENTURY_COLORS.c1600;
  if (year < 1800) return CENTURY_COLORS.c1700;
  if (year < 1900) return CENTURY_COLORS.c1800;
  return CENTURY_COLORS.c1900;
}

function isSuperNode(node: RawNode): boolean {
  if (Number(node.id) === SUPER_NODE_ID) return true;
  return /^others\s+connected\s+with/i.test(String(node.name || '').trim());
}

export function getNodePosition(node: ConstellationNode, mode: LayoutMode): Vec3 {
  if (mode === 'cylinder') return node.posCylinder;
  if (mode === 'galaxy') return node.posGalaxy;
  return node.posHelix;
}

export function getNodeColor(node: ConstellationNode, mode: ColorMode): [number, number, number] {
  if (mode === 'generation') return node.colorGeneration;
  if (mode === 'gender') return node.colorGender;
  return node.colorCentury;
}

export function yearToHelixZ(year: number): number {
  const t = Math.max(0, Math.min(1, (year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)));
  return -95 + t * 190;
}

export function yearToCylinderY(year: number): number {
  const t = Math.max(0, Math.min(1, (year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)));
  return -75 + t * 150;
}

export function buildConstellationGraph(
  rawNodes: RawNode[],
  rawLinks: RawLink[],
  options: { includeSuperNode?: boolean } = {},
): ConstellationGraph {
  const includeSuper = Boolean(options.includeSuperNode);
  const filteredNodes = rawNodes.filter((n) => n && (includeSuper || !isSuperNode(n)));
  const indexById = new Map<number, number>();
  filteredNodes.forEach((n, idx) => indexById.set(n.id, idx));

  const adj: number[][] = filteredNodes.map(() => []);
  const validEdges: Array<{ a: number; b: number; relation: string }> = [];

  for (const link of rawLinks) {
    if (!link) continue;
    const a = indexById.get(link.source);
    const b = indexById.get(link.target);
    if (a === undefined || b === undefined || a === b) continue;
    adj[a].push(b);
    adj[b].push(a);
    validEdges.push({ a, b, relation: link.relation || 'associated' });
  }

  // Connected components via BFS
  const compOf = new Int32Array(filteredNodes.length).fill(-1);
  const compMembers: number[][] = [];
  for (let i = 0; i < filteredNodes.length; i += 1) {
    if (compOf[i] !== -1) continue;
    const compId = compMembers.length;
    const queue = [i];
    const members: number[] = [];
    compOf[i] = compId;
    for (let q = 0; q < queue.length; q += 1) {
      const curr = queue[q];
      members.push(curr);
      const neighbors = adj[curr];
      for (let k = 0; k < neighbors.length; k += 1) {
        const nxt = neighbors[k];
        if (compOf[nxt] === -1) {
          compOf[nxt] = compId;
          queue.push(nxt);
        }
      }
    }
    compMembers.push(members);
  }

  const rankedCompIds = compMembers
    .map((m, id) => ({ id, size: m.length }))
    .sort((a, b) => b.size - a.size);
  const rankByComp = new Int32Array(compMembers.length);
  rankedCompIds.forEach((entry, rank) => {
    rankByComp[entry.id] = rank;
  });

  // Compute component median birth year for placing undated relatives near family
  const compMedianYear = new Float32Array(compMembers.length);
  for (let cid = 0; cid < compMembers.length; cid += 1) {
    const yrs: number[] = [];
    for (const idx of compMembers[cid]) {
      const py = parseYear(filteredNodes[idx].birthYear);
      if (py !== null) yrs.push(py);
    }
    if (yrs.length > 0) {
      yrs.sort((a, b) => a - b);
      compMedianYear[cid] = yrs[Math.floor(yrs.length / 2)];
    } else {
      compMedianYear[cid] = 1785;
    }
  }

  let isolatedCount = 0;
  const nodes: ConstellationNode[] = filteredNodes.map((raw, idx) => {
    const deg = adj[idx].length;
    if (deg === 0) isolatedCount += 1;
    const cid = compOf[idx];
    const cRank = rankByComp[cid];
    const cSize = compMembers[cid].length;

    const genRaw = raw.generation;
    const generation =
      typeof genRaw === 'number' && Number.isFinite(genRaw) && genRaw >= 0
        ? Math.min(10, Math.floor(genRaw))
        : 0;

    const parsedYear = parseYear(raw.birthYear);
    const yearEstimated = parsedYear === null;
    const h1 = hash01(raw.id, 1);
    const h2 = hash01(raw.id, 2);
    const h3 = hash01(raw.id, 3);

    const estYear =
      cSize > 1
        ? compMedianYear[cid] + (h1 - 0.5) * 44
        : generation > 0
          ? 1625 + generation * 28 + (h1 - 0.5) * 20
          : 1640 + h1 * 240;
    const year = parsedYear !== null ? parsedYear : Math.max(MIN_YEAR, Math.min(MAX_YEAR, Math.round(estYear)));
    const t = (year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR);

    // 1. Time Helix (Z = year, spiraling arms, outer halo for isolated stars)
    const sectorAngle = cRank === 0 ? 0 : ((cRank * 2.399963) % (Math.PI * 2));
    const helixAngle = t * Math.PI * 2 * 3.2 + sectorAngle + (h2 - 0.5) * (deg === 0 ? 0.9 : 1.15);
    const helixRadius =
      deg === 0
        ? 47 + h3 * 16
        : (cRank === 0 ? 11 + generation * 3.1 : 22 + Math.min(20, cRank * 0.25)) + (h3 - 0.5) * 8;
    const posHelix: Vec3 = [
      Math.cos(helixAngle) * helixRadius,
      Math.sin(helixAngle) * helixRadius,
      yearToHelixZ(year),
    ];

    // 2. Century Tower (Y = year, hub ancestors near core, outer branches radiating)
    const cylAngle =
      cRank === 0
        ? h2 * Math.PI * 2
        : ((cRank * 2.399963) % (Math.PI * 2)) + (h2 - 0.5) * 0.45;
    const cylRadius =
      deg === 0
        ? 46 + h3 * 14
        : Math.max(5, 38 - Math.min(26, Math.log2(deg + 1) * 7.5)) + (h3 - 0.5) * 10;
    const posCylinder: Vec3 = [
      Math.cos(cylAngle) * cylRadius,
      yearToCylinderY(year),
      Math.sin(cylAngle) * cylRadius,
    ];

    // 3. Constellation Galaxy (Main lineage spiral core + companion clusters on rim)
    let posGalaxy: Vec3;
    if (cRank === 0) {
      const arm = idx % 3;
      const armRadius = 4 + Math.pow(t, 0.9) * 38 + (h3 - 0.5) * 7;
      const armAngle = arm * ((Math.PI * 2) / 3) + armRadius * 0.14 + (h2 - 0.5) * 0.65;
      const yGen = (generation > 0 ? generation : t * 7) * 5.2 - 18 + (h1 - 0.5) * 4.5;
      posGalaxy = [Math.cos(armAngle) * armRadius, yGen, Math.sin(armAngle) * armRadius];
    } else if (deg === 0) {
      const haloAngle = h2 * Math.PI * 2;
      const haloR = 64 + h3 * 22;
      posGalaxy = [Math.cos(haloAngle) * haloR, (h1 - 0.5) * 34, Math.sin(haloAngle) * haloR];
    } else {
      const orbitAngle = (cRank * 2.399963) % (Math.PI * 2);
      const orbitR = 46 + (cRank % 5) * 6;
      const localR = (1 + Math.sqrt(h3) * Math.min(9, cSize * 0.85));
      const localAngle = h2 * Math.PI * 2;
      posGalaxy = [
        Math.cos(orbitAngle) * orbitR + Math.cos(localAngle) * localR,
        (h1 - 0.5) * 20,
        Math.sin(orbitAngle) * orbitR + Math.sin(localAngle) * localR,
      ];
    }

    const gRaw = String(raw.gender || '').toUpperCase();
    const gender: 'M' | 'F' | 'U' = gRaw === 'M' ? 'M' : gRaw === 'F' ? 'F' : 'U';

    return {
      id: raw.id,
      index: idx,
      name: String(raw.name || `Person #${raw.id}`).trim(),
      gender,
      generation,
      birthYearRaw: raw.birthYear != null ? String(raw.birthYear) : '',
      deathYearRaw: raw.deathYear != null ? String(raw.deathYear) : '',
      year,
      yearEstimated,
      born: String(raw.born || '').trim(),
      text: String(raw.text || '').trim(),
      degree: deg,
      componentId: cid,
      componentRank: cRank,
      componentSize: cSize,
      posHelix,
      posCylinder,
      posGalaxy,
      colorCentury: centuryColor(year, yearEstimated),
      colorGeneration: generationColor(generation),
      colorGender: GENDER_COLORS[gender],
    };
  });

  const edges: ConstellationEdge[] = validEdges.map((e) => ({
    sourceIndex: e.a,
    targetIndex: e.b,
    relation: e.relation,
    color: EDGE_COLORS[e.relation] || EDGE_COLORS.associated,
  }));

  return {
    nodes,
    edges,
    indexById,
    stats: {
      totalPeople: rawNodes.length,
      renderedPeople: nodes.length,
      totalEdges: edges.length,
      componentCount: compMembers.length,
      largestComponentSize: rankedCompIds[0]?.size || 0,
      isolatedCount,
    },
  };
}

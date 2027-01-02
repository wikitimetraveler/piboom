/**
 * Development work by David Lane
 */
export interface RawNode {
  id: number;
  name?: string;
  generation?: number | null;
  gender?: string;
  birthYear?: number | string;
  deathYear?: number | string;
  born?: string;
  deathPlace?: string;
  burial?: string;
  text?: string;
}

export interface RawLink {
  source: number;
  target: number;
  relation: 'father' | 'mother' | 'spouse' | 'associated' | string;
  color?: string;
}

export type LayoutMode = 'helix' | 'cylinder' | 'galaxy';
export type ColorMode = 'century' | 'generation' | 'gender';
export type Vec3 = [number, number, number];

export interface FeaturedAncestor {
  id: number;
  label: string;
  year: number;
  portraitUrl: string;
}

export interface KinshipPreset {
  id: string;
  label: string;
  fromId: number;
  toId: number;
}

export interface ConstellationNode {
  id: number;
  index: number;
  name: string;
  gender: 'M' | 'F' | 'U';
  generation: number;
  birthYearRaw: string;
  deathYearRaw: string;
  year: number;
  yearEstimated: boolean;
  born: string;
  text: string;
  degree: number;
  componentId: number;
  componentRank: number;
  componentSize: number;
  posHelix: Vec3;
  posCylinder: Vec3;
  posGalaxy: Vec3;
  colorCentury: [number, number, number];
  colorGeneration: [number, number, number];
  colorGender: [number, number, number];
}

export interface ConstellationEdge {
  sourceIndex: number;
  targetIndex: number;
  relation: string;
  color: [number, number, number];
}

export interface ConstellationGraph {
  nodes: ConstellationNode[];
  edges: ConstellationEdge[];
  indexById: Map<number, number>;
  stats: {
    totalPeople: number;
    renderedPeople: number;
    totalEdges: number;
    componentCount: number;
    largestComponentSize: number;
    isolatedCount: number;
  };
}

export interface KinshipStep {
  index: number;
  person: {
    id: number;
    name: string;
    birthYear?: number | string;
    deathYear?: number | string;
    born?: string;
    generation?: number | null;
  };
  step: {
    direction: string;
    relation: string;
    label: string;
    phrase: string;
    viaParent?: string;
    fromId: number;
    toId: number;
  } | null;
}

export interface KinshipPathResult {
  found: boolean;
  via: string;
  hops: number;
  headline: string | null;
  summary: string | null;
  steps: KinshipStep[];
}

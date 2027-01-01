export type NoteKind = 'markdown' | 'canvas' | 'text';

export interface VaultStatus {
  configured: boolean;
  writable: boolean;
  vaultName: string;
  fileCount: number;
  markdownCount: number;
  canvasCount: number;
  /** Notes can be changed here, but only after signing in. */
  signInToEdit?: boolean;
  reason?: string;
}

export interface TreeNode {
  name: string;
  path: string;
  kind: 'folder' | 'file';
  ext?: string;
  noteKind?: NoteKind;
  size?: number;
  mtimeMs?: number;
  children?: TreeNode[];
}

export interface OutgoingLink {
  target: string;
  heading: string | null;
  alias: string | null;
  resolvedPath: string | null;
}

export interface Backlink {
  path: string;
  name: string;
  snippet: string;
}

export interface CanvasNode {
  id: string;
  type: 'text' | 'file' | 'link' | 'group' | string;
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  file?: string;
  subpath?: string;
  url?: string;
  label?: string;
  color?: string;
}

export type CanvasSide = 'top' | 'right' | 'bottom' | 'left';

export interface CanvasEdge {
  id: string;
  fromNode: string;
  fromSide?: CanvasSide;
  toNode: string;
  toSide?: CanvasSide;
  color?: string;
  label?: string;
  fromEnd?: string;
  toEnd?: string;
}

export interface CanvasData {
  valid: boolean;
  error?: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

export interface VaultNote {
  path: string;
  name: string;
  ext: string;
  noteKind: NoteKind;
  content: string;
  version: string;
  size: number;
  mtimeMs: number;
  frontmatter: {
    raw: string;
    data: Record<string, string | number | boolean | string[]>;
  };
  tags: string[];
  outgoingLinks: OutgoingLink[];
  backlinks: Backlink[];
  canvas?: CanvasData;
}

export interface GraphNode {
  path: string;
  name: string;
  noteKind: NoteKind;
  tags: string[];
  excerpt: string;
}

export interface VaultGraph {
  vaultName: string;
  nodes: GraphNode[];
  /** [fromIndex, toIndex] pairs into nodes */
  links: [number, number][];
}

export interface SearchMatch {
  line: number;
  text: string;
}

export interface SearchResult {
  path: string;
  name: string;
  noteKind: NoteKind;
  nameMatch: boolean;
  matches: SearchMatch[];
}

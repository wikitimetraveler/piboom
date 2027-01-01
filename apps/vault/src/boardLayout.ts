import type { GraphNode } from './types';

export const CARD_W = 210;
export const CARD_H = 92;
const GAP = 16;
const SUB_PAD = 20;
const SUB_HEAD = 56;
const TOP_PAD = 36;
const TOP_HEAD = 112;
const SUB_GAP = 32;
const TOP_GAP = 90;

export interface Point {
  x: number;
  y: number;
}

export interface Rect extends Point {
  w: number;
  h: number;
}

export interface Frame extends Rect {
  id: string;
  label: string;
  count: number;
  color: string;
}

export interface BoardLayout {
  areas: Frame[];
  folders: Frame[];
  cards: Map<string, Point & { color: string }>;
  bounds: Rect;
}

const AREA_COLORS = ['#c4a15a', '#6f9fb8', '#c4694a', '#6fa58a', '#a58bb8', '#b8a88a'];

function placeRows(boxes: Rect[], gap: number, rowWidth: number): { w: number; h: number } {
  let x = 0;
  let y = 0;
  let rowH = 0;
  let maxX = 0;
  for (const box of boxes) {
    if (x > 0 && x + box.w > rowWidth) {
      x = 0;
      y += rowH + gap;
      rowH = 0;
    }
    box.x = x;
    box.y = y;
    x += box.w + gap;
    rowH = Math.max(rowH, box.h);
    maxX = Math.max(maxX, box.x + box.w);
  }
  return { w: maxX, h: y + rowH };
}

/**
 * Places boxes in rows, tallest first, trying a range of row widths and keeping the one
 * that shows largest in a view of the given aspect ratio. Mutates x/y.
 */
function packRows(boxes: Rect[], gap: number, aspect: number): { w: number; h: number } {
  const sorted = [...boxes].sort((a, b) => b.h - a.h || b.w - a.w);
  const min = Math.max(...boxes.map((b) => b.w));
  const max = boxes.reduce((sum, b) => sum + b.w + gap, 0);
  let bestWidth = max;
  let bestCost = Infinity;
  for (let i = 0; i <= 40; i += 1) {
    const width = min + ((max - min) * i) / 40;
    const size = placeRows(sorted, gap, width);
    const cost = Math.max(size.w / aspect, size.h);
    if (cost < bestCost) {
      bestCost = cost;
      bestWidth = width;
    }
  }
  return placeRows(sorted, gap, bestWidth);
}

/** Top-level folders become areas, their subfolders become frames, and notes fill each frame as a grid. */
export function layoutBoard(nodes: GraphNode[], vaultName: string): BoardLayout {
  const tree = new Map<string, Map<string, GraphNode[]>>();
  for (const node of nodes) {
    const segments = node.path.split('/');
    const area = segments.length > 1 ? segments[0] : '';
    const folder = segments.slice(0, -1).join('/');
    if (!tree.has(area)) tree.set(area, new Map());
    const folders = tree.get(area)!;
    if (!folders.has(folder)) folders.set(folder, []);
    folders.get(folder)!.push(node);
  }

  const areaNames = [...tree.keys()].sort((a, b) => a.localeCompare(b));
  const built = areaNames.map((areaName, areaIndex) => {
    const color = AREA_COLORS[areaIndex % AREA_COLORS.length];
    const folders = [...tree.get(areaName)!].map(([folder, files]) => {
      const cols = Math.max(1, Math.round(Math.sqrt((files.length * 1.6 * CARD_H) / CARD_W)));
      const rows = Math.ceil(files.length / cols);
      return {
        id: folder,
        label: folder === areaName ? 'Top level' : folder.slice(areaName.length + 1),
        count: files.length,
        color,
        files: [...files].sort((a, b) => a.name.localeCompare(b.name)),
        cols,
        x: 0,
        y: 0,
        w: SUB_PAD * 2 + cols * CARD_W + (cols - 1) * GAP,
        h: SUB_HEAD + SUB_PAD + rows * CARD_H + (rows - 1) * GAP,
      };
    });
    const size = packRows(folders, SUB_GAP, 1.8);
    return {
      id: areaName,
      label: areaName || vaultName || 'Vault',
      count: folders.reduce((sum, f) => sum + f.count, 0),
      color,
      folders,
      x: 0,
      y: 0,
      w: Math.max(size.w + TOP_PAD * 2, 680),
      h: size.h + TOP_HEAD + TOP_PAD,
    };
  });

  const total = built.length ? packRows(built, TOP_GAP, 1.9) : { w: 800, h: 500 };
  const cards: BoardLayout['cards'] = new Map();
  const folders: Frame[] = [];
  for (const area of built) {
    for (const f of area.folders) {
      const fx = area.x + TOP_PAD + f.x;
      const fy = area.y + TOP_HEAD + f.y;
      folders.push({ id: f.id, label: f.label, count: f.count, color: f.color, x: fx, y: fy, w: f.w, h: f.h });
      f.files.forEach((node, i) => {
        cards.set(node.path, {
          x: fx + SUB_PAD + (i % f.cols) * (CARD_W + GAP),
          y: fy + SUB_HEAD + Math.floor(i / f.cols) * (CARD_H + GAP),
          color: f.color,
        });
      });
    }
  }
  return {
    areas: built.map(({ id, label, count, color, x, y, w, h }) => ({ id, label, count, color, x, y, w, h })),
    folders,
    cards,
    bounds: { x: 0, y: 0, ...total },
  };
}

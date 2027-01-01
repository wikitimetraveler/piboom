import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { fetchGraph, fetchNote, resolveNotePath } from '../api';
import { CARD_H, CARD_W, layoutBoard } from '../boardLayout';
import type { Point, Rect } from '../boardLayout';
import type { GraphNode, TreeNode, VaultGraph, VaultNote } from '../types';
import MarkdownPreview from './MarkdownPreview';

interface VaultBoardProps {
  files: TreeNode[];
  vaultName: string;
  searchRef: RefObject<HTMLInputElement | null>;
  onOpenNote: (notePath: string) => void;
}

interface View extends Point {
  s: number;
}

type Moved = Record<string, Point>;

type Gesture =
  | { kind: 'pan'; startX: number; startY: number; view: View; moved: boolean }
  | { kind: 'card'; startX: number; startY: number; path: string; origin: Point; moved: boolean }
  | { kind: 'pinch'; dist: number; mid: Point; view: View };

/** Where the board was left, so opening a note and coming back keeps your place. */
let lastPlace: { view: View; selected: string | null } | null = null;

/** Above this many cards on screen they are too small to read, so they are drawn as plain blocks. */
const MAX_LIVE_CARDS = 700;

const MIN_SCALE = 0.012;
const MAX_SCALE = 2.5;
const clampScale = (s: number) => Math.max(MIN_SCALE, Math.min(MAX_SCALE, s));
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function loadMoved(key: string): Moved {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '{}');
    return parsed && typeof parsed === 'object' ? (parsed as Moved) : {};
  } catch {
    return {};
  }
}

const Card = memo(function Card({
  node,
  x,
  y,
  color,
  linkCount,
  state,
  onActivate,
}: {
  node: GraphNode;
  x: number;
  y: number;
  color: string;
  linkCount: number;
  state: '' | 'is-selected' | 'is-linked' | 'is-dim';
  onActivate: (path: string) => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      data-card={node.path}
      className={`vb-card ${state}`}
      style={{ transform: `translate(${x}px, ${y}px)`, width: CARD_W, height: CARD_H, '--card': color } as CSSProperties}
      title={node.path}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onActivate(node.path);
        }
      }}
    >
      <div className="vb-card-title">
        {node.noteKind === 'canvas' && <i className="bi bi-diagram-3" />}
        <span>{node.name}</span>
        {linkCount > 0 && <small>{linkCount}</small>}
      </div>
      <p>{node.excerpt}</p>
    </div>
  );
});

export default function VaultBoard({ files, vaultName, searchRef, onOpenNote }: VaultBoardProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<Gesture | null>(null);
  const pointersRef = useRef(new Map<number, Point>());
  const fittedRef = useRef(lastPlace !== null);

  const [stageSize, setStageSize] = useState({ w: 1200, h: 800 });
  const [graph, setGraph] = useState<VaultGraph | null>(null);
  const [linksMissing, setLinksMissing] = useState(false);
  const [view, setView] = useState<View>(lastPlace?.view || { x: 0, y: 0, s: 0.2 });
  const [selected, setSelected] = useState<string | null>(lastPlace?.selected || null);
  const [showAllLinks, setShowAllLinks] = useState(false);
  const [query, setQuery] = useState('');
  const [note, setNote] = useState<VaultNote | null>(null);
  const [noteError, setNoteError] = useState('');

  const storageKey = `vaultBoard:${vaultName}`;
  const [moved, setMoved] = useState<Moved>(() => loadMoved(storageKey));

  // The file list changes after every create, rename, save, or delete, so it doubles as the refresh signal.
  useEffect(() => {
    let cancelled = false;
    fetchGraph()
      .then((data) => {
        if (cancelled) return;
        setGraph(data);
        setLinksMissing(false);
      })
      .catch(() => {
        if (cancelled) return;
        // Still draw the board from the file list; only links and previews are lost.
        setGraph({
          vaultName,
          links: [],
          nodes: files.map((f) => ({
            path: f.path,
            name: f.name.replace(/\.[^.]+$/, ''),
            noteKind: f.noteKind || 'text',
            tags: [],
            excerpt: '',
          })),
        });
        setLinksMissing(true);
      });
    return () => {
      cancelled = true;
    };
  }, [files, vaultName]);

  const layout = useMemo(
    () => layoutBoard(graph?.nodes || [], vaultName),
    [graph, vaultName]
  );

  const neighbours = useMemo(() => {
    const map = new Map<string, Set<string>>();
    if (!graph) return map;
    const add = (a: string, b: string) => {
      if (!map.has(a)) map.set(a, new Set());
      map.get(a)!.add(b);
    };
    for (const [from, to] of graph.links) {
      const a = graph.nodes[from]?.path;
      const b = graph.nodes[to]?.path;
      if (!a || !b) continue;
      add(a, b);
      add(b, a);
    }
    return map;
  }, [graph]);

  const positionOf = useCallback(
    (path: string): Point | null => moved[path] || layout.cards.get(path) || null,
    [layout, moved]
  );

  const zoomTo = useCallback((rect: Rect, maxScale = 1.1) => {
    const el = stageRef.current;
    if (!el) return;
    const pad = Math.min(60, el.clientWidth * 0.06);
    const s = clamp(
      Math.min((el.clientWidth - pad * 2) / rect.w, (el.clientHeight - pad * 2) / rect.h),
      MIN_SCALE,
      maxScale
    );
    setView({
      s,
      x: el.clientWidth / 2 - (rect.x + rect.w / 2) * s,
      y: el.clientHeight / 2 - (rect.y + rect.h / 2) * s,
    });
  }, []);

  const fitAll = useCallback(() => {
    // Include cards that were dragged outside the original layout.
    let { x: x1, y: y1 } = layout.bounds;
    let x2 = x1 + layout.bounds.w;
    let y2 = y1 + layout.bounds.h;
    for (const [path, p] of Object.entries(moved)) {
      if (!layout.cards.has(path)) continue;
      x1 = Math.min(x1, p.x);
      y1 = Math.min(y1, p.y);
      x2 = Math.max(x2, p.x + CARD_W);
      y2 = Math.max(y2, p.y + CARD_H);
    }
    zoomTo({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
  }, [layout, moved, zoomTo]);

  useEffect(() => {
    if (!graph || fittedRef.current) return;
    fittedRef.current = true;
    fitAll();
  }, [graph, fitAll]);

  useEffect(() => {
    if (fittedRef.current) lastPlace = { view, selected };
  }, [view, selected]);

  const zoomAt = useCallback((factor: number, px?: number, py?: number) => {
    const el = stageRef.current;
    if (!el) return;
    const cx = px ?? el.clientWidth / 2;
    const cy = py ?? el.clientHeight / 2;
    setView((v) => {
      const s = clampScale(v.s * factor);
      return { s, x: cx - ((cx - v.x) / v.s) * s, y: cy - ((cy - v.y) / v.s) * s };
    });
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setStageSize({ w: el.clientWidth, h: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // React registers wheel listeners as passive, so preventDefault needs a native one.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomAt(Math.exp(-clamp(e.deltaY, -120, 120) * 0.0016), e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const select = useCallback((path: string) => setSelected(path), []);

  const selectAndCentre = useCallback(
    (path: string) => {
      const p = positionOf(path);
      setSelected(path);
      if (p) zoomTo({ x: p.x - 260, y: p.y - 180, w: CARD_W + 520, h: CARD_H + 360 });
    },
    [positionOf, zoomTo]
  );

  // Load the selected note into the reader
  useEffect(() => {
    setNote(null);
    setNoteError('');
    if (!selected) return;
    let cancelled = false;
    fetchNote(selected)
      .then((res) => !cancelled && setNote(res.note))
      .catch((err) => !cancelled && setNoteError(err instanceof Error ? err.message : 'Could not open this note'));
    return () => {
      cancelled = true;
    };
  }, [selected]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle || !graph) return null;
    return new Set(
      graph.nodes
        .filter((n) => `${n.path} ${n.tags.join(' ')} ${n.excerpt}`.toLowerCase().includes(needle))
        .map((n) => n.path)
    );
  }, [graph, query]);

  const visible = useMemo(() => {
    const x1 = -view.x / view.s - CARD_W;
    const y1 = -view.y / view.s - CARD_H;
    const x2 = (stageSize.w - view.x) / view.s;
    const y2 = (stageSize.h - view.y) / view.s;
    return (graph?.nodes || []).filter((node) => {
      const p = moved[node.path] || layout.cards.get(node.path);
      return p && p.x > x1 && p.x < x2 && p.y > y1 && p.y < y2;
    });
  }, [graph, layout, moved, stageSize, view]);

  const asBlocks = visible.length > MAX_LIVE_CARDS;

  const stateOf = useCallback(
    (path: string): '' | 'is-selected' | 'is-linked' | 'is-dim' => {
      if (path === selected) return 'is-selected';
      if (matches) return matches.has(path) ? 'is-linked' : 'is-dim';
      if (selected) return neighbours.get(selected)?.has(path) ? 'is-linked' : 'is-dim';
      return '';
    },
    [matches, neighbours, selected]
  );

  /** One SVG path per colour and state, covering every card, so panning does not rebuild it. */
  const blocks = useMemo(() => {
    if (!asBlocks || !graph) return null;
    const paths = new Map<string, { color: string; state: string; d: string }>();
    for (const node of graph.nodes) {
      const base = layout.cards.get(node.path);
      if (!base) continue;
      const p = moved[node.path] || base;
      const state = stateOf(node.path);
      const key = `${base.color}|${state}`;
      if (!paths.has(key)) paths.set(key, { color: base.color, state, d: '' });
      paths.get(key)!.d += `M${p.x} ${p.y}h${CARD_W}v${CARD_H}h${-CARD_W}z`;
    }
    return [...paths.values()];
  }, [asBlocks, graph, layout, moved, stateOf]);

  const cards = useMemo(() => {
    if (asBlocks) return null;
    return visible.map((node) => {
      const base = layout.cards.get(node.path)!;
      const p = moved[node.path] || base;
      return (
        <Card
          key={node.path}
          node={node}
          x={p.x}
          y={p.y}
          color={base.color}
          linkCount={neighbours.get(node.path)?.size || 0}
          state={stateOf(node.path)}
          onActivate={select}
        />
      );
    });
  }, [asBlocks, layout, moved, neighbours, select, stateOf, visible]);

  const zoomToMatches = () => {
    const points = [...(matches || [])].map(positionOf).filter((p): p is Point => p !== null);
    if (!points.length) return;
    const x = Math.min(...points.map((p) => p.x));
    const y = Math.min(...points.map((p) => p.y));
    zoomTo({
      x,
      y,
      w: Math.max(...points.map((p) => p.x)) + CARD_W - x,
      h: Math.max(...points.map((p) => p.y)) + CARD_H - y,
    });
    if (points.length === 1) setSelected([...matches!][0]);
  };

  const saveMoved = (next: Moved) => {
    try {
      if (Object.keys(next).length) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
    } catch {
      // Private browsing: positions last until the page closes
    }
  };

  /** The card under the pointer, including ones currently drawn as plain blocks. */
  const cardAt = (target: HTMLElement, clientX: number, clientY: number): string | undefined => {
    const live = target.closest<HTMLElement>('[data-card]')?.dataset.card;
    const el = stageRef.current;
    if (live || !blocks || !el || !graph) return live;
    const rect = el.getBoundingClientRect();
    const x = (clientX - rect.left - view.x) / view.s;
    const y = (clientY - rect.top - view.y) / view.s;
    return graph.nodes.find((n) => {
      const p = positionOf(n.path);
      return p && x >= p.x && x <= p.x + CARD_W && y >= p.y && y <= p.y + CARD_H;
    })?.path;
  };

  const startPinch = () => {
    const [a, b] = [...pointersRef.current.values()];
    gestureRef.current = {
      kind: 'pinch',
      dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      view,
    };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('.vb-frame-label')) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
    if (pointersRef.current.size === 2) {
      startPinch();
      return;
    }
    const path = cardAt(target, e.clientX, e.clientY);
    const origin = path ? positionOf(path) : null;
    const start = { startX: e.clientX, startY: e.clientY, moved: false };
    gestureRef.current =
      path && origin ? { kind: 'card', path, origin, ...start } : { kind: 'pan', view, ...start };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gestureRef.current;
    if (!g) return;
    if (g.kind === 'pinch') {
      const [a, b] = [...pointersRef.current.values()];
      if (!a || !b) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const s = clampScale((g.view.s * Math.hypot(a.x - b.x, a.y - b.y)) / g.dist);
      const worldX = (g.mid.x - rect.left - g.view.x) / g.view.s;
      const worldY = (g.mid.y - rect.top - g.view.y) / g.view.s;
      setView({
        s,
        x: (a.x + b.x) / 2 - rect.left - worldX * s,
        y: (a.y + b.y) / 2 - rect.top - worldY * s,
      });
      return;
    }
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (!g.moved && Math.hypot(dx, dy) < 5) return;
    g.moved = true;
    if (g.kind === 'pan') {
      setView({ ...g.view, x: g.view.x + dx, y: g.view.y + dy });
    } else {
      const { path, origin } = g;
      setMoved((prev) => ({
        ...prev,
        [path]: { x: Math.round(origin.x + dx / view.s), y: Math.round(origin.y + dy / view.s) },
      }));
    }
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.delete(e.pointerId)) return;
    const g = gestureRef.current;
    gestureRef.current = null;
    if (!g || g.kind === 'pinch') return;
    if (g.moved) {
      if (g.kind === 'card') saveMoved(moved);
    } else if (e.type === 'pointerup') {
      setSelected(g.kind === 'card' ? g.path : null);
    }
  };

  const centre = useCallback(
    (path: string) => {
      const p = positionOf(path);
      return p ? { x: p.x + CARD_W / 2, y: p.y + CARD_H / 2 } : null;
    },
    [positionOf]
  );

  // One path for every link keeps thousands of lines cheap to draw.
  const allLinksPath = useMemo(() => {
    if (!showAllLinks || !graph) return '';
    let d = '';
    for (const [from, to] of graph.links) {
      const a = centre(graph.nodes[from].path);
      const b = centre(graph.nodes[to].path);
      if (a && b) d += `M${a.x} ${a.y}L${b.x} ${b.y}`;
    }
    return d;
  }, [centre, graph, showAllLinks]);

  const selectedLinksPath = useMemo(() => {
    const a = selected ? centre(selected) : null;
    if (!a || !selected) return '';
    let d = '';
    for (const path of neighbours.get(selected) || []) {
      const b = centre(path);
      if (!b) continue;
      const bend = (b.x - a.x) * 0.4;
      d += `M${a.x} ${a.y}C${a.x + bend} ${a.y} ${b.x - bend} ${b.y} ${b.x} ${b.y}`;
    }
    return d;
  }, [centre, neighbours, selected]);

  const handleWikilink = useCallback(
    (target: string) => {
      const path = resolveNotePath(target, files);
      if (path) selectAndCentre(path);
      else setNoteError(`There is no note called "${target}" yet.`);
    },
    [files, selectAndCentre]
  );

  const movedCount = Object.keys(moved).length;
  const linkedCount = selected ? neighbours.get(selected)?.size || 0 : 0;

  return (
    <div className="vb-root">
      <div className="vb-board">
        <div className="vb-toolbar">
          <label className="vb-search">
            <i className="bi bi-search" />
            <input
              ref={searchRef}
              type="search"
              placeholder="Find on the canvas"
              aria-label="Find on the canvas"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && zoomToMatches()}
            />
            {matches && <span>{matches.size} found</span>}
          </label>
          <button
            type="button"
            className={showAllLinks ? 'is-active' : ''}
            aria-pressed={showAllLinks}
            disabled={linksMissing}
            onClick={() => setShowAllLinks((v) => !v)}
          >
            All links
          </button>
          {movedCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setMoved({});
                saveMoved({});
              }}
            >
              Reset layout
            </button>
          )}
        </div>

        <div className="vb-zoom">
          <button type="button" aria-label="Zoom out" onClick={() => zoomAt(0.75)}>
            <i className="bi bi-dash-lg" />
          </button>
          <span>{Math.round(view.s * 100)}%</span>
          <button type="button" aria-label="Zoom in" onClick={() => zoomAt(1.33)}>
            <i className="bi bi-plus-lg" />
          </button>
          <button type="button" onClick={fitAll}>
            Fit all
          </button>
        </div>

        {linksMissing && (
          <p className="vb-notice" role="status">
            Links and previews didn&rsquo;t load. If the server was running before this update, restart it.
          </p>
        )}

        <div
          ref={stageRef}
          className={`vb-stage${view.s < 0.45 ? ' is-far' : ''}${asBlocks ? ' is-blocks' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={(e) => {
            const path = cardAt(e.target as HTMLElement, e.clientX, e.clientY);
            if (path) onOpenNote(path);
          }}
        >
          {!graph && <p className="vb-loading">Laying out your notes…</p>}
          <div
            className="vb-world"
            style={
              {
                transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`,
                '--area-size': `${clamp(17 / view.s, 26, 84)}px`,
                '--folder-size': `${clamp(12 / view.s, 17, 40)}px`,
              } as CSSProperties
            }
          >
            {[...layout.areas, ...layout.folders].map((f, i) => (
              <div
                key={`${i < layout.areas.length ? 'area' : 'folder'}:${f.id}`}
                className={i < layout.areas.length ? 'vb-area' : 'vb-folder'}
                style={{ left: f.x, top: f.y, width: f.w, height: f.h, '--card': f.color } as CSSProperties}
              >
                <button
                  type="button"
                  className="vb-frame-label"
                  style={
                    asBlocks && i < layout.areas.length
                      ? { fontSize: Math.max(84, Math.min(18 / view.s, f.w / 8)) }
                      : undefined
                  }
                  title={`Zoom to ${f.id || f.label}`}
                  onClick={() => zoomTo(f)}
                >
                  {f.label} <small>{f.count}</small>
                </button>
              </div>
            ))}
            {allLinksPath && (
              <svg className="vb-links vb-links-all" width="1" height="1" aria-hidden="true">
                <path d={allLinksPath} />
              </svg>
            )}
            {blocks && (
              <svg className="vb-links vb-blocks" width="1" height="1" aria-hidden="true">
                {blocks.map((b) => (
                  <path key={`${b.color}${b.state}`} className={b.state} d={b.d} style={{ '--card': b.color } as CSSProperties} />
                ))}
              </svg>
            )}
            {cards}
            {selectedLinksPath && (
              <svg className="vb-links vb-links-selected" width="1" height="1" aria-hidden="true">
                <path d={selectedLinksPath} />
              </svg>
            )}
          </div>
        </div>
      </div>

      {selected && (
        <aside className="vb-reader" aria-label="Selected note">
          <header>
            <div>
              <strong>{selected.split('/').pop()?.replace(/\.[^.]+$/, '')}</strong>
              <span>
                {linkedCount} linked note{linkedCount === 1 ? '' : 's'}
              </span>
            </div>
            <button type="button" className="vault-btn-primary vault-btn-sm" onClick={() => onOpenNote(selected)}>
              Open
            </button>
            <button
              type="button"
              className="vault-icon-btn"
              aria-label="Close note"
              onClick={() => setSelected(null)}
            >
              <i className="bi bi-x-lg" />
            </button>
          </header>
          <div className="vb-reader-body">
            {noteError && <p className="vb-reader-msg">{noteError}</p>}
            {!note && !noteError && <p className="vb-reader-msg">Loading…</p>}
            {note &&
              (note.noteKind === 'canvas' ? (
                <p className="vb-reader-msg">This is a canvas file. Open it to see its own board.</p>
              ) : (
                <MarkdownPreview content={note.content} onNavigateWikilink={handleWikilink} />
              ))}
          </div>
        </aside>
      )}
    </div>
  );
}

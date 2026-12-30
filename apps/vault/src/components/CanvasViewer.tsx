import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from 'react';
import type { CanvasData, CanvasEdge, CanvasNode, CanvasSide } from '../types';

interface CanvasViewerProps {
  rawContent: string;
  onNavigateFile: (target: string) => void;
}

const OBSIDIAN_COLORS: Record<string, string> = {
  '1': '#ef4444',
  '2': '#f97316',
  '3': '#eab308',
  '4': '#22c55e',
  '5': '#06b6d4',
  '6': '#a855f7',
};

function resolveColor(color?: string): string | null {
  if (!color) return null;
  const trimmed = color.trim();
  if (OBSIDIAN_COLORS[trimmed]) return OBSIDIAN_COLORS[trimmed];
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(trimmed)) return trimmed;
  return null;
}

function parseCanvasClient(raw: string): CanvasData {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { valid: false, error: 'Canvas root must be a JSON object', nodes: [], edges: [] };
    }
    const nodes = Array.isArray(parsed.nodes) ? (parsed.nodes as CanvasNode[]) : [];
    const edges = Array.isArray(parsed.edges) ? (parsed.edges as CanvasEdge[]) : [];
    return { valid: true, nodes, edges };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid canvas JSON',
      nodes: [],
      edges: [],
    };
  }
}

function sideAnchor(node: CanvasNode, side?: CanvasSide): { x: number; y: number } {
  const x = Number(node.x) || 0;
  const y = Number(node.y) || 0;
  const w = Number(node.width) || 200;
  const h = Number(node.height) || 100;
  switch (side) {
    case 'top':
      return { x: x + w / 2, y };
    case 'bottom':
      return { x: x + w / 2, y: y + h };
    case 'left':
      return { x, y: y + h / 2 };
    case 'right':
    default:
      return { x: x + w, y: y + h / 2 };
  }
}

function sideVector(side?: CanvasSide): { dx: number; dy: number } {
  switch (side) {
    case 'top':
      return { dx: 0, dy: -1 };
    case 'bottom':
      return { dx: 0, dy: 1 };
    case 'left':
      return { dx: -1, dy: 0 };
    case 'right':
    default:
      return { dx: 1, dy: 0 };
  }
}

function pickSide(from: CanvasNode, to: CanvasNode): { fromSide: CanvasSide; toSide: CanvasSide } {
  const fx = from.x + from.width / 2;
  const fy = from.y + from.height / 2;
  const tx = to.x + to.width / 2;
  const ty = to.y + to.height / 2;
  const dx = tx - fx;
  const dy = ty - fy;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? { fromSide: 'right', toSide: 'left' } : { fromSide: 'left', toSide: 'right' };
  }
  return dy >= 0 ? { fromSide: 'bottom', toSide: 'top' } : { fromSide: 'top', toSide: 'bottom' };
}

function edgeGeometry(edge: CanvasEdge, nodeMap: Map<string, CanvasNode>) {
  const fromNode = nodeMap.get(edge.fromNode);
  const toNode = nodeMap.get(edge.toNode);
  if (!fromNode || !toNode) return null;
  const fallback = pickSide(fromNode, toNode);
  const fromSide = edge.fromSide || fallback.fromSide;
  const toSide = edge.toSide || fallback.toSide;
  const start = sideAnchor(fromNode, fromSide);
  const end = sideAnchor(toNode, toSide);
  const dist = Math.hypot(end.x - start.x, end.y - start.y);
  const tension = Math.max(40, Math.min(180, dist * 0.35));
  const sv = sideVector(fromSide);
  const ev = sideVector(toSide);
  const c1x = start.x + sv.dx * tension;
  const c1y = start.y + sv.dy * tension;
  const c2x = end.x + ev.dx * tension;
  const c2y = end.y + ev.dy * tension;
  const midX = (start.x + 3 * c1x + 3 * c2x + end.x) / 8;
  const midY = (start.y + 3 * c1y + 3 * c2y + end.y) / 8;
  return {
    d: `M ${start.x} ${start.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${end.x} ${end.y}`,
    midX,
    midY,
  };
}

export default function CanvasViewer({ rawContent, onNavigateFile }: CanvasViewerProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [pan, setPan] = useState({ x: 40, y: 40 });
  const [scale, setScale] = useState(1);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const canvas = useMemo(() => parseCanvasClient(rawContent), [rawContent]);

  const bounds = useMemo(() => {
    if (!canvas.nodes.length) {
      return { minX: 0, minY: 0, maxX: 600, maxY: 400 };
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const n of canvas.nodes) {
      const x = Number(n.x) || 0;
      const y = Number(n.y) || 0;
      const w = Number(n.width) || 200;
      const h = Number(n.height) || 100;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x + w > maxX) maxX = x + w;
      if (y + h > maxY) maxY = y + h;
    }
    return { minX, minY, maxX, maxY };
  }, [canvas.nodes]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, CanvasNode>();
    for (const n of canvas.nodes) {
      if (n && typeof n.id === 'string') map.set(n.id, n);
    }
    return map;
  }, [canvas.nodes]);

  const fitView = useCallback(() => {
    const el = stageRef.current;
    if (!el || !canvas.nodes.length) {
      setPan({ x: 40, y: 40 });
      setScale(1);
      return;
    }
    const pad = 64;
    const contentW = Math.max(200, bounds.maxX - bounds.minX);
    const contentH = Math.max(160, bounds.maxY - bounds.minY);
    const vw = el.clientWidth || 800;
    const vh = el.clientHeight || 500;
    const nextScale = Math.max(0.15, Math.min(1.5, Math.min((vw - pad * 2) / contentW, (vh - pad * 2) / contentH)));
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;
    setScale(nextScale);
    setPan({
      x: vw / 2 - cx * nextScale,
      y: vh / 2 - cy * nextScale,
    });
  }, [bounds, canvas.nodes.length]);

  useEffect(() => {
    fitView();
  }, [fitView]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    setPan({
      x: dragRef.current.panX + (e.clientX - dragRef.current.x),
      y: dragRef.current.panY + (e.clientY - dragRef.current.y),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pointerX = e.clientX - rect.left;
    const pointerY = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setScale((prev) => {
      const next = Math.max(0.15, Math.min(2.5, prev * factor));
      const worldX = (pointerX - pan.x) / prev;
      const worldY = (pointerY - pan.y) / prev;
      setPan({
        x: pointerX - worldX * next,
        y: pointerY - worldY * next,
      });
      return next;
    });
  };

  if (!canvas.valid) {
    return (
      <div className="cv-error">
        <i className="bi bi-exclamation-triangle" />
        <strong>Invalid JSON Canvas</strong>
        <p>{canvas.error}</p>
        <span>Switch to JSON or Split mode to fix the syntax.</span>
      </div>
    );
  }

  const groups = canvas.nodes.filter((n) => n.type === 'group');
  const cards = canvas.nodes.filter((n) => n.type !== 'group');

  const svgPad = 400;
  const svgX = bounds.minX - svgPad;
  const svgY = bounds.minY - svgPad;
  const svgW = Math.max(1000, bounds.maxX - bounds.minX + svgPad * 2);
  const svgH = Math.max(800, bounds.maxY - bounds.minY + svgPad * 2);

  return (
    <div
      ref={stageRef}
      className="cv-stage"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
    >
      <div className="cv-toolbar">
        <span>
          {canvas.nodes.length} node{canvas.nodes.length === 1 ? '' : 's'} · {canvas.edges.length} edge{canvas.edges.length === 1 ? '' : 's'}
        </span>
        <button type="button" className="cv-btn" onClick={() => setScale((s) => Math.max(0.15, s * 0.85))} title="Zoom out">
          <i className="bi bi-dash" />
        </button>
        <span className="cv-zoom">{Math.round(scale * 100)}%</span>
        <button type="button" className="cv-btn" onClick={() => setScale((s) => Math.min(2.5, s * 1.15))} title="Zoom in">
          <i className="bi bi-plus" />
        </button>
        <button type="button" className="cv-btn" onClick={fitView} title="Fit canvas">
          <i className="bi bi-arrows-fullscreen" /> Fit
        </button>
      </div>

      {!canvas.nodes.length ? (
        <div className="cv-empty">
          <i className="bi bi-diagram-3" />
          <p>This canvas is empty. Edit its JSON in Split or JSON view to add nodes and edges.</p>
        </div>
      ) : (
        <div
          className="cv-world"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          }}
        >
          {/* Groups behind edges & cards */}
          {groups.map((node) => {
            const accent = resolveColor(node.color) || 'var(--zen-primary)';
            return (
              <div
                key={node.id}
                className="cv-group"
                style={{
                  left: node.x,
                  top: node.y,
                  width: node.width,
                  height: node.height,
                  borderColor: accent,
                }}
              >
                {node.label && <div className="cv-group-label" style={{ backgroundColor: accent }}>{node.label}</div>}
              </div>
            );
          })}

          {/* Edges layer */}
          <svg
            className="cv-edges"
            style={{ left: svgX, top: svgY, width: svgW, height: svgH }}
            viewBox={`${svgX} ${svgY} ${svgW} ${svgH}`}
          >
            <defs>
              <marker
                id="cv-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
              </marker>
            </defs>
            {canvas.edges.map((edge) => {
              const geom = edgeGeometry(edge, nodeMap);
              if (!geom) return null;
              const stroke = resolveColor(edge.color) || undefined;
              return (
                <g key={edge.id} style={stroke ? { color: stroke } : undefined}>
                  <path
                    d={geom.d}
                    className="cv-edge-path"
                    stroke={stroke || 'currentColor'}
                    markerEnd={edge.toEnd === 'none' ? undefined : 'url(#cv-arrow)'}
                    markerStart={edge.fromEnd === 'arrow' ? 'url(#cv-arrow)' : undefined}
                  />
                  {edge.label && (
                    <g transform={`translate(${geom.midX}, ${geom.midY})`}>
                      <rect
                        x={-edge.label.length * 3.8 - 8}
                        y={-11}
                        width={edge.label.length * 7.6 + 16}
                        height={22}
                        rx={6}
                        className="cv-edge-label-bg"
                      />
                      <text textAnchor="middle" dominantBaseline="central" className="cv-edge-label">
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Nodes layer */}
          {cards.map((node) => {
            const accent = resolveColor(node.color);
            return (
              <div
                key={node.id}
                className={`cv-node cv-node-${node.type}`}
                style={{
                  left: node.x,
                  top: node.y,
                  width: node.width,
                  height: node.height,
                  borderColor: accent || undefined,
                }}
              >
                {node.type === 'text' && (
                  <div className="cv-node-text">{node.text || ''}</div>
                )}
                {node.type === 'file' && (
                  <button
                    type="button"
                    className="cv-node-file-btn"
                    onClick={() => node.file && onNavigateFile(node.file)}
                    title={`Open ${node.file || ''}`}
                  >
                    <i className="bi bi-file-earmark-text" />
                    <span>{node.file || 'Untitled file'}</span>
                  </button>
                )}
                {node.type === 'link' && (
                  <a
                    href={node.url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cv-node-link"
                  >
                    <i className="bi bi-box-arrow-up-right" />
                    <span>{node.url || 'Link'}</span>
                  </a>
                )}
                {node.type !== 'text' && node.type !== 'file' && node.type !== 'link' && (
                  <div className="cv-node-text">{node.label || node.text || node.type}</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

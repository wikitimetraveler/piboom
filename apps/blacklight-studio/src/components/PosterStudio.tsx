import React, { useEffect, useRef, useState } from 'react';
import {
  BACKGROUND_OPTIONS,
  BORDER_OPTIONS,
  CENTERPIECE_OPTIONS,
  FLUORESCENT_PALETTES,
  FONT_OPTIONS,
  POSTER_PRESETS,
  STAMP_CATALOG,
} from '../data/presets';
import { createPosterThumbnail, POSTER_HEIGHT, POSTER_WIDTH, renderPoster } from '../lib/posterRenderer';
import type {
  PosterConfig,
  PosterPalette,
  PosterStamp,
  PosterStroke,
  StampKind,
  SymmetryMode,
} from '../types/studio';

interface PosterStudioProps {
  config: PosterConfig;
  onChange: (next: PosterConfig) => void;
  uvOn: boolean;
  uvIntensity: number;
  pipeSnapshotUrl: string | null;
  onSave: (name: string, thumbnail: string, subtitle: string) => void;
  onExportToast: (message: string) => void;
  onJumpToPipeForge: () => void;
}

type ToolMode = 'view' | 'brush' | 'stamp';

const SYMMETRY_OPTIONS: Array<{ value: SymmetryMode; label: string }> = [
  { value: 'none', label: 'Off' },
  { value: 'mirror-x', label: 'Mirror' },
  { value: 'quad', label: '4x' },
  { value: 'radial-8', label: '8x' },
  { value: 'radial-12', label: '12x' },
];

export const PosterStudio: React.FC<PosterStudioProps> = ({
  config,
  onChange,
  uvOn,
  uvIntensity,
  pipeSnapshotUrl,
  onSave,
  onExportToast,
  onJumpToPipeForge,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pipeImgRef = useRef<HTMLImageElement | null>(null);
  const [pipeImgVersion, setPipeImgVersion] = useState(0);

  const [tool, setTool] = useState<ToolMode>('brush');
  const [activeColor, setActiveColor] = useState(config.palette.primary);
  const [brushSize, setBrushSize] = useState(10);
  const [symmetry, setSymmetry] = useState<SymmetryMode>('radial-8');
  const [activeStamp, setActiveStamp] = useState<StampKind>('mushroom');
  const [stampSize, setStampSize] = useState(64);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<Array<{ strokes: PosterStroke[]; stamps: PosterStamp[] }>>([]);
  const [redoStack, setRedoStack] = useState<Array<{ strokes: PosterStroke[]; stamps: PosterStamp[] }>>([]);

  useEffect(() => {
    setActiveColor(config.palette.primary);
  }, [config.palette.id]);

  useEffect(() => {
    if (!pipeSnapshotUrl) {
      pipeImgRef.current = null;
      setPipeImgVersion((v) => v + 1);
      return;
    }
    const img = new Image();
    img.onload = () => {
      pipeImgRef.current = img;
      setPipeImgVersion((v) => v + 1);
    };
    img.src = pipeSnapshotUrl;
  }, [pipeSnapshotUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderPoster(canvas, config, uvOn, uvIntensity, pipeImgRef.current);
  }, [config, uvOn, uvIntensity, pipeImgVersion]);

  useEffect(() => {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (canvasRef.current) {
          renderPoster(canvasRef.current, config, uvOn, uvIntensity, pipeImgRef.current);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pushHistory = () => {
    setHistory((prev) => [...prev.slice(-24), { strokes: config.strokes, stamps: config.stamps }]);
    setRedoStack([]);
  };

  const toCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * POSTER_WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * POSTER_HEIGHT,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === 'view') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toCanvasCoords(e);
    pushHistory();

    if (tool === 'stamp') {
      const nextStamp: PosterStamp = {
        id: `stamp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: activeStamp,
        x: pt.x,
        y: pt.y,
        size: stampSize,
        color: activeColor,
        rotation: (Math.random() - 0.5) * 0.25,
      };
      onChange({ ...config, stamps: [...config.stamps, nextStamp] });
      return;
    }

    setIsDrawing(true);
    const nextStroke: PosterStroke = {
      id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      color: activeColor,
      size: brushSize,
      symmetry,
      points: [pt],
    };
    onChange({ ...config, strokes: [...config.strokes, nextStroke] });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || tool !== 'brush') return;
    const pt = toCanvasCoords(e);
    if (config.strokes.length === 0) return;
    const last = config.strokes[config.strokes.length - 1];
    const updated: PosterStroke = { ...last, points: [...last.points, pt] };
    onChange({ ...config, strokes: [...config.strokes.slice(0, -1), updated] });
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setRedoStack((r) => [...r, { strokes: config.strokes, stamps: config.stamps }]);
    onChange({ ...config, strokes: prev.strokes, stamps: prev.stamps });
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setHistory((h) => [...h, { strokes: config.strokes, stamps: config.stamps }]);
    onChange({ ...config, strokes: next.strokes, stamps: next.stamps });
  };

  const handleClearMarks = () => {
    if (config.strokes.length === 0 && config.stamps.length === 0) return;
    pushHistory();
    onChange({ ...config, strokes: [], stamps: [] });
  };

  const handlePreset = (preset: PosterConfig) => {
    pushHistory();
    onChange({
      ...preset,
      palette: { ...preset.palette },
      strokes: [],
      stamps: [],
    });
  };

  const handlePaletteSelect = (palette: PosterPalette) => {
    onChange({ ...config, palette: { ...palette } });
    setActiveColor(palette.primary);
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.download = `${(config.headline || 'blacklight-poster').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    onExportToast('Exported 900×1200 blacklight poster PNG');
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const thumb = createPosterThumbnail(canvas);
    const title = config.headline.trim() || config.presetName;
    onSave(title, thumb, `${config.palette.name} · ${config.centerpiece}`);
  };

  const swatches = [
    config.palette.primary,
    config.palette.secondary,
    config.palette.accent,
    config.palette.highlight,
    '#ff2bd6',
    '#00f5ff',
    '#a6ff00',
    '#ff6a00',
  ];

  return (
    <div className="uv-workbench">
      <aside className="uv-panel" aria-label="Poster controls">
        <div className="uv-section">
          <div className="uv-section-title">
            <i className="bi bi-stars" /> Velvet Poster Presets
          </div>
          <div className="uv-chip-grid">
            {POSTER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`uv-chip ${config.presetName === preset.presetName ? 'active' : ''}`}
                onClick={() => handlePreset(preset)}
              >
                {preset.presetName}
              </button>
            ))}
          </div>
        </div>

        <div className="uv-section">
          <div className="uv-section-title">
            <i className="bi bi-type" /> Typography
          </div>
          <label className="uv-field">
            <span>Headline</span>
            <input
              type="text"
              value={config.headline}
              maxLength={28}
              onChange={(e) => onChange({ ...config, headline: e.target.value })}
            />
          </label>
          <label className="uv-field">
            <span>Subhead</span>
            <input
              type="text"
              value={config.subhead}
              maxLength={42}
              onChange={(e) => onChange({ ...config, subhead: e.target.value })}
            />
          </label>
          <div className="uv-row">
            <label className="uv-field flex-1">
              <span>Font</span>
              <select
                value={config.font}
                onChange={(e) => onChange({ ...config, font: e.target.value as PosterConfig['font'] })}
              >
                {FONT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="uv-toggle-inline">
              <input
                type="checkbox"
                checked={config.archedText}
                onChange={(e) => onChange({ ...config, archedText: e.target.checked })}
              />
              <span>Arch</span>
            </label>
          </div>
        </div>

        <div className="uv-section">
          <div className="uv-section-title">
            <i className="bi bi-layers" /> Artwork &amp; Velvet
          </div>
          <label className="uv-field">
            <span>Centerpiece</span>
            <select
              value={config.centerpiece}
              onChange={(e) =>
                onChange({ ...config, centerpiece: e.target.value as PosterConfig['centerpiece'] })
              }
            >
              {CENTERPIECE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <div className="uv-row">
            <label className="uv-field flex-1">
              <span>Background</span>
              <select
                value={config.background}
                onChange={(e) =>
                  onChange({ ...config, background: e.target.value as PosterConfig['background'] })
                }
              >
                {BACKGROUND_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="uv-field flex-1">
              <span>Border</span>
              <select
                value={config.border}
                onChange={(e) => onChange({ ...config, border: e.target.value as PosterConfig['border'] })}
              >
                {BORDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="uv-field">
            <span>Pattern Density ({config.bgDensity})</span>
            <input
              type="range"
              min={8}
              max={28}
              value={config.bgDensity}
              onChange={(e) => onChange({ ...config, bgDensity: Number(e.target.value) })}
            />
          </label>
          <label className="uv-toggle-inline">
            <input
              type="checkbox"
              checked={config.velvetFlock}
              onChange={(e) => onChange({ ...config, velvetFlock: e.target.checked })}
            />
            <span>Flocked black-velvet grain</span>
          </label>
        </div>

        <div className="uv-section">
          <div className="uv-section-title">
            <i className="bi bi-palette" /> Fluorescent Ink Palette
          </div>
          <div className="uv-palette-grid">
            {FLUORESCENT_PALETTES.map((pal) => (
              <button
                key={pal.id}
                type="button"
                className={`uv-palette-btn ${config.palette.id === pal.id ? 'active' : ''}`}
                onClick={() => handlePaletteSelect(pal)}
              >
                <span className="uv-palette-dots">
                  <i style={{ background: pal.primary }} />
                  <i style={{ background: pal.secondary }} />
                  <i style={{ background: pal.accent }} />
                  <i style={{ background: pal.highlight }} />
                </span>
                <span>{pal.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="uv-section">
          <div className="uv-section-title">
            <i className="bi bi-brush" /> Paint &amp; Stamp Tools
          </div>
          <div className="uv-seg">
            <button
              type="button"
              className={tool === 'brush' ? 'active' : ''}
              onClick={() => setTool('brush')}
            >
              <i className="bi bi-brush" /> Brush
            </button>
            <button
              type="button"
              className={tool === 'stamp' ? 'active' : ''}
              onClick={() => setTool('stamp')}
            >
              <i className="bi bi-patch-plus" /> Stamp
            </button>
            <button
              type="button"
              className={tool === 'view' ? 'active' : ''}
              onClick={() => setTool('view')}
            >
              <i className="bi bi-eye" /> View
            </button>
          </div>

          <div className="uv-swatch-row">
            {swatches.map((hex, i) => (
              <button
                key={`${hex}-${i}`}
                type="button"
                aria-label={`Ink color ${hex}`}
                className={`uv-swatch ${activeColor.toLowerCase() === hex.toLowerCase() ? 'active' : ''}`}
                style={{ background: hex }}
                onClick={() => setActiveColor(hex)}
              />
            ))}
            <input
              type="color"
              aria-label="Custom ink color"
              value={activeColor}
              onChange={(e) => setActiveColor(e.target.value)}
              className="uv-color-input"
            />
          </div>

          {tool === 'brush' && (
            <>
              <label className="uv-field">
                <span>Brush Size ({brushSize}px)</span>
                <input
                  type="range"
                  min={3}
                  max={36}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                />
              </label>
              <div className="uv-field">
                <span>Mandala Symmetry</span>
                <div className="uv-seg compact">
                  {SYMMETRY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={symmetry === opt.value ? 'active' : ''}
                      onClick={() => setSymmetry(opt.value)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tool === 'stamp' && (
            <>
              <div className="uv-stamp-grid">
                {STAMP_CATALOG.map((item) => (
                  <button
                    key={item.kind}
                    type="button"
                    className={`uv-stamp-btn ${activeStamp === item.kind ? 'active' : ''}`}
                    onClick={() => setActiveStamp(item.kind)}
                    title={item.label}
                  >
                    <span>{item.icon}</span>
                    <small>{item.label}</small>
                  </button>
                ))}
              </div>
              <label className="uv-field">
                <span>Stamp Size ({stampSize}px)</span>
                <input
                  type="range"
                  min={28}
                  max={140}
                  value={stampSize}
                  onChange={(e) => setStampSize(Number(e.target.value))}
                />
              </label>
            </>
          )}

          <div className="uv-action-row">
            <button type="button" className="uv-btn ghost" onClick={handleUndo} disabled={history.length === 0}>
              <i className="bi bi-arrow-counterclockwise" /> Undo
            </button>
            <button type="button" className="uv-btn ghost" onClick={handleRedo} disabled={redoStack.length === 0}>
              <i className="bi bi-arrow-clockwise" /> Redo
            </button>
            <button type="button" className="uv-btn ghost" onClick={handleClearMarks}>
              <i className="bi bi-eraser" /> Clear
            </button>
          </div>
        </div>
      </aside>

      <section className="uv-stage-col">
        {pipeSnapshotUrl && config.centerpiece !== 'custom-pipe' && (
          <div className="uv-handoff-banner">
            <span>
              <i className="bi bi-fire" /> Your custom 3D pipe snapshot is ready!
            </span>
            <button
              type="button"
              className="uv-btn primary"
              onClick={() => onChange({ ...config, centerpiece: 'custom-pipe' })}
            >
              Feature My Pipe on Poster
            </button>
          </div>
        )}

        <div className={`uv-easel ${uvOn ? 'uv-lit' : 'daylight-lit'}`}>
          <div className="uv-lamp-bar" aria-hidden="true" />
          <canvas
            ref={canvasRef}
            width={POSTER_WIDTH}
            height={POSTER_HEIGHT}
            className={`uv-poster-canvas tool-${tool}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            aria-label="Black light poster canvas"
          />
        </div>

        <div className="uv-stage-actions">
          <button type="button" className="uv-btn primary" onClick={handleExportPng}>
            <i className="bi bi-download" /> Export PNG
          </button>
          <button type="button" className="uv-btn secondary" onClick={handleSave}>
            <i className="bi bi-bookmark-plus" /> Save to Shelf
          </button>
          <button type="button" className="uv-btn ghost" onClick={onJumpToPipeForge}>
            <i className="bi bi-badge-3d" /> Sculpt a 3D Pipe
          </button>
        </div>
        <p className="uv-hint">
          {tool === 'brush'
            ? `Drag directly on the velvet poster to paint glowing lines (${symmetry === 'none' ? 'single brush' : `${symmetry} symmetry`}).`
            : tool === 'stamp'
              ? `Click anywhere on the poster to stamp glowing ${activeStamp} icons.`
              : 'Preview mode — toggle the 365nm UV tube at the top to compare Blacklight vs Daylight.'}
        </p>
      </section>
    </div>
  );
};

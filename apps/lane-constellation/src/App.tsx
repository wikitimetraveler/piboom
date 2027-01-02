/**
 * Development work by David Lane
 */
import { useEffect, useMemo, useState } from 'react';
import ConstellationScene from './ConstellationScene';
import {
  FEATURED_ANCESTORS,
  KINSHIP_PRESETS,
  buildConstellationGraph,
} from './constellationLayout';
import type {
  ColorMode,
  ConstellationNode,
  KinshipPathResult,
  LayoutMode,
  RawLink,
  RawNode,
} from './types';
import './App.css';

export default function App() {
  const [rawData, setRawData] = useState<{ nodes: RawNode[]; links: RawLink[] } | null>(null);
  const [error, setError] = useState<string>('');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('helix');
  const [colorMode, setColorMode] = useState<ColorMode>('century');
  const [showEdges, setShowEdges] = useState<boolean>(true);
  const [showPortraits, setShowPortraits] = useState<boolean>(true);
  const [showRings, setShowRings] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [panelOpen, setPanelOpen] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [flyTarget, setFlyTarget] = useState<{ id: number; seq: number } | null>(null);
  const [resetSeq, setResetSeq] = useState<number>(0);

  const [beamFromId, setBeamFromId] = useState<number | null>(4);
  const [beamResult, setBeamResult] = useState<KinshipPathResult | null>(null);
  const [beamLoading, setBeamLoading] = useState<boolean>(false);
  const [beamError, setBeamError] = useState<string>('');

  useEffect(() => {
    let alive = true;
    fetch('/api/genealogy/data')
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!alive) return;
        const nodes = json?.data?.nodes;
        const links = json?.data?.links;
        if (!Array.isArray(nodes) || !Array.isArray(links)) {
          throw new Error('Unexpected response from /api/genealogy/data');
        }
        setRawData({ nodes, links });
      })
      .catch((err) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      alive = false;
    };
  }, []);

  const graph = useMemo(
    () => (rawData ? buildConstellationGraph(rawData.nodes, rawData.links) : null),
    [rawData],
  );

  const selectedNode = useMemo<ConstellationNode | null>(() => {
    if (!graph || selectedId === null) return null;
    const idx = graph.indexById.get(selectedId);
    return idx !== undefined ? graph.nodes[idx] : null;
  }, [graph, selectedId]);

  const searchResults = useMemo(() => {
    if (!graph) return [];
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const hits: ConstellationNode[] = [];
    for (const node of graph.nodes) {
      if (
        node.name.toLowerCase().includes(q) ||
        node.born.toLowerCase().includes(q) ||
        node.birthYearRaw.toLowerCase().includes(q) ||
        String(node.id) === q
      ) {
        hits.push(node);
        if (hits.length >= 25) break;
      }
    }
    return hits;
  }, [graph, search]);

  const kinshipPathIds = useMemo(
    () => (beamResult?.found ? beamResult.steps.map((s) => s.person.id) : []),
    [beamResult],
  );

  const fireKinshipBeam = async (fromId: number, toId: number) => {
    setBeamLoading(true);
    setBeamError('');
    try {
      const res = await fetch(
        `/api/genealogy/path?from=${encodeURIComponent(String(fromId))}&to=${encodeURIComponent(String(toId))}&via=kin`,
      );
      const data = (await res.json()) as KinshipPathResult & { error?: string };
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      if (!data.found) {
        setBeamResult(null);
        setBeamError('No kinship path found between those two ancestors.');
        return;
      }
      setBeamResult(data);
      setBeamFromId(fromId);
    } catch (err) {
      setBeamResult(null);
      setBeamError(err instanceof Error ? err.message : String(err));
    } finally {
      setBeamLoading(false);
    }
  };

  const focusNodeById = (id: number) => {
    setSelectedId(id);
    setFlyTarget({ id, seq: Date.now() });
    setPanelOpen(true);
  };

  const legendItems =
    colorMode === 'century'
      ? [
          { color: '#f0b454', label: '1600s' },
          { color: '#e07a5f', label: '1700s' },
          { color: '#56b4e9', label: '1800s' },
          { color: '#52c49b', label: '1900s' },
          { color: '#8d99ae', label: 'Undated' },
        ]
      : colorMode === 'generation'
        ? [
            { color: '#f0b454', label: 'Gen 0–1' },
            { color: '#e07a5f', label: 'Gen 3' },
            { color: '#9c7bd1', label: 'Gen 6' },
            { color: '#56b4e9', label: 'Gen 8' },
            { color: '#52c49b', label: 'Gen 10' },
          ]
        : [
            { color: '#56b4e9', label: 'Male' },
            { color: '#f27aa8', label: 'Female' },
            { color: '#caa56c', label: 'Unknown' },
          ];

  return (
    <div className="lc-shell">
      <div className="lc-stage">
        {graph ? (
          <ConstellationScene
            graph={graph}
            layoutMode={layoutMode}
            colorMode={colorMode}
            showEdges={showEdges}
            showPortraits={showPortraits}
            showRings={showRings}
            autoRotate={autoRotate}
            selectedId={selectedId}
            kinshipPathIds={kinshipPathIds}
            flyTarget={flyTarget}
            resetSeq={resetSeq}
            onSelectNode={(node) => {
              setSelectedId(node.id);
              setPanelOpen(true);
            }}
          />
        ) : (
          <div className="lc-webgl-fallback">
            <i className="bi bi-stars" aria-hidden="true" />
            <h2>{error ? 'Could not load family galaxy' : 'Mapping 4,910 ancestors into 3D space…'}</h2>
            {error && <p className="lc-muted">{error}</p>}
          </div>
        )}

        {/* Top-left Observatory HUD */}
        <header className="lc-hud-title">
          <div className="lc-kicker">Lane Family Observatory · Three.js</div>
          <h1>3D Time-Helix &amp; Constellation</h1>
          <div className="lc-subtitle">
            {graph
              ? `${graph.stats.renderedPeople.toLocaleString()} stars · ${graph.stats.totalEdges.toLocaleString()} links · ${graph.stats.componentCount} clusters`
              : 'Loading /api/genealogy/data…'}
          </div>
          <div className="lc-legend-row">
            {legendItems.map((it) => (
              <span key={it.label}><i style={{ background: it.color }} />{it.label}</span>
            ))}
          </div>
        </header>

        {/* Top-right Controls */}
        <div className="lc-hud-controls">
          <div className="lc-pill-group" role="group" aria-label="3D layout">
            {([
              ['helix', 'Time Helix'],
              ['cylinder', 'Century Tower'],
              ['galaxy', 'Galaxy'],
            ] as const).map(([mode, lbl]) => (
              <button
                key={mode}
                type="button"
                className={layoutMode === mode ? 'is-on' : ''}
                onClick={() => setLayoutMode(mode)}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="lc-pill-group" role="group" aria-label="Star colors">
            {([
              ['century', 'Century'],
              ['generation', 'Gen'],
              ['gender', 'Gender'],
            ] as const).map(([mode, lbl]) => (
              <button
                key={mode}
                type="button"
                className={colorMode === mode ? 'is-on' : ''}
                onClick={() => setColorMode(mode)}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="lc-pill-group" role="group" aria-label="Visual toggles">
            <button type="button" className={showEdges ? 'is-on' : ''} onClick={() => setShowEdges((v) => !v)}>Edges</button>
            <button type="button" className={showPortraits ? 'is-on' : ''} onClick={() => setShowPortraits((v) => !v)}>Portraits</button>
            <button type="button" className={showRings ? 'is-on' : ''} onClick={() => setShowRings((v) => !v)}>Rings</button>
            <button type="button" className={autoRotate ? 'is-on' : ''} onClick={() => setAutoRotate((v) => !v)}>Orbit</button>
            <button type="button" onClick={() => setResetSeq((n) => n + 1)} title="Reset camera">Reset</button>
          </div>

          {!panelOpen && (
            <button type="button" className="lc-reopen-btn" onClick={() => setPanelOpen(true)}>
              <i className="bi bi-layout-sidebar-reverse" /> Inspector
            </button>
          )}
        </div>

        {/* Bottom Featured Ancestor Quick-Jump Strip */}
        <div className="lc-featured-strip" aria-label="Featured ancestors">
          <span className="lc-featured-label">Jump to:</span>
          {FEATURED_ANCESTORS.map((anc) => (
            <button
              key={anc.id}
              type="button"
              className={`lc-featured-chip ${selectedId === anc.id ? 'is-on' : ''}`}
              onClick={() => focusNodeById(anc.id)}
            >
              {anc.label} <span>{anc.year}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Right Inspector & Kinship Beam Panel */}
      {panelOpen && (
        <aside className="lc-panel" aria-label="Constellation inspector and kinship beam">
          <div className="lc-panel-head">
            <h2>Constellation Inspector</h2>
            <button type="button" className="lc-icon-btn" onClick={() => setPanelOpen(false)} aria-label="Close panel">
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <div className="lc-search-box">
            <i className="bi bi-search" />
            <input
              type="search"
              placeholder="Search name, year, birthplace, ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {searchResults.length > 0 && (
            <div className="lc-search-results">
              {searchResults.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className="lc-result-row"
                  onClick={() => {
                    focusNodeById(n.id);
                    setSearch('');
                  }}
                >
                  <span className="lc-result-name">{n.name}</span>
                  <span className="lc-result-meta">{n.birthYearRaw || `~${n.year}`}</span>
                </button>
              ))}
            </div>
          )}

          {selectedNode && (
            <section className="lc-card">
              <div className="lc-card-kicker">Selected Star · #{selectedNode.id}</div>
              <h3>{selectedNode.name}</h3>
              <div className="lc-card-meta">
                {selectedNode.birthYearRaw || `~${selectedNode.year} (est.)`}
                {selectedNode.deathYearRaw ? ` – ${selectedNode.deathYearRaw}` : ''}
                {selectedNode.generation > 0 ? ` · Gen ${selectedNode.generation}` : ''}
                {` · ${selectedNode.degree} link${selectedNode.degree === 1 ? '' : 's'}`}
              </div>
              {selectedNode.born && <div className="lc-card-place"><i className="bi bi-geo-alt" /> {selectedNode.born}</div>}
              {selectedNode.text && (
                <p className="lc-card-bio">
                  {selectedNode.text.length > 180 ? `${selectedNode.text.slice(0, 180)}…` : selectedNode.text}
                </p>
              )}
              <div className="lc-card-actions">
                <a
                  className="lc-btn"
                  href={`/family/lane-memorial-wall.html?personId=${encodeURIComponent(String(selectedNode.id))}`}
                >
                  <i className="bi bi-heart" /> Memorial
                </a>
                <button
                  type="button"
                  className="lc-btn"
                  onClick={() => setBeamFromId(selectedNode.id)}
                >
                  Set Start (A)
                </button>
                {beamFromId !== null && beamFromId !== selectedNode.id && (
                  <button
                    type="button"
                    className="lc-btn lc-btn-gold"
                    onClick={() => fireKinshipBeam(beamFromId, selectedNode.id)}
                  >
                    <i className="bi bi-lightning-charge" /> Beam to Here
                  </button>
                )}
              </div>
            </section>
          )}

          <section className="lc-card">
            <div className="lc-card-kicker">3D Kinship Laser Beam</div>
            <p className="lc-card-hint">
              Fire a golden beam along the shortest path between any two ancestors in 3D space.
              {beamFromId !== null && ` Start A: #${beamFromId}.`}
            </p>
            <div className="lc-preset-list">
              {KINSHIP_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="lc-preset-btn"
                  disabled={beamLoading}
                  onClick={() => fireKinshipBeam(p.fromId, p.toId)}
                >
                  <i className="bi bi-bezier2" /> {p.label}
                </button>
              ))}
            </div>

            {beamLoading && <div className="lc-beam-status">Tracing kinship path…</div>}
            {beamError && <div className="lc-beam-error">{beamError}</div>}

            {beamResult?.found && (
              <div className="lc-beam-chain">
                <div className="lc-beam-head">
                  <span>{beamResult.hops} hop{beamResult.hops === 1 ? '' : 's'}</span>
                  <button
                    type="button"
                    className="lc-link-btn"
                    onClick={() => setBeamResult(null)}
                  >
                    Clear beam
                  </button>
                </div>
                {beamResult.steps.map((s) => (
                  <button
                    key={`${s.index}-${s.person.id}`}
                    type="button"
                    className="lc-hop-row"
                    onClick={() => focusNodeById(s.person.id)}
                  >
                    <span className="lc-hop-rel">
                      {s.step ? s.step.label : 'Start'}
                    </span>
                    <span className="lc-hop-name">{s.person.name}</span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <div className="lc-edge-legend">
            <span><i style={{ background: '#4ec9f5' }} />Father</span>
            <span><i style={{ background: '#f27aa8' }} />Mother</span>
            <span><i style={{ background: '#f0b454' }} />Spouse</span>
          </div>
          <a className="lc-path-link" href="/family/lane-path.html">
            <i className="bi bi-signpost-split" /> Open full Kinship Path tool
          </a>
        </aside>
      )}
    </div>
  );
}

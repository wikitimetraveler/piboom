/**
 * Development work by David Lane
 */
import { useEffect, useMemo, useState } from 'react';
import MigrationMap from './MigrationMap';
import { eraCaptionForYear, eraColorForYear, type LngLat } from './geoArcs';
import type {
  ActiveCorridor,
  CameraPresetId,
  MigrationDataset,
  WindowMode,
} from './types';
import './App.css';

const MIN_YEAR = 1600;
const MAX_YEAR = 1907;
const PLAY_START_YEAR = 1630;
const WINDOW_HALF_SPAN = 25;

function parseNumYear(raw: number | string | null | undefined): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  const m = String(raw).match(/\b(1[6-9]\d{2})\b/);
  return m ? Number(m[1]) : null;
}

export default function App() {
  const [dataset, setDataset] = useState<MigrationDataset | null>(null);
  const [error, setError] = useState<string>('');
  const [year, setYear] = useState<number>(MAX_YEAR);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [windowMode, setWindowMode] = useState<WindowMode>('cumulative');
  const [showArcs, setShowArcs] = useState<boolean>(true);
  const [showPulses, setShowPulses] = useState<boolean>(true);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [selectedTownId, setSelectedTownId] = useState<string | null>(null);
  const [selectedCorridorId, setSelectedCorridorId] = useState<string | null>(null);
  const [cameraCmd, setCameraCmd] = useState<{ id: CameraPresetId; seq: number } | null>(null);
  const [focusBounds, setFocusBounds] = useState<{ coords: [LngLat, LngLat]; seq: number } | null>(null);

  useEffect(() => {
    let alive = true;
    fetch('/api/genealogy/migration')
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!alive) return;
        if (!json.success) throw new Error(json.error || 'Failed to load migration data');
        setDataset({
          meta: json.meta,
          places: json.places || [],
          flows: json.flows || [],
          corridors: json.corridors || [],
        });
      })
      .catch((err) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      alive = false;
    };
  }, []);

  // Time-lapse playback loop
  useEffect(() => {
    if (!playing) return undefined;
    const ms = speed === 4 ? 55 : speed === 2 ? 110 : 210;
    const timer = window.setInterval(() => {
      setYear((prev) => {
        if (prev >= MAX_YEAR) {
          setPlaying(false);
          return MAX_YEAR;
        }
        return prev + 1;
      });
    }, ms);
    return () => window.clearInterval(timer);
  }, [playing, speed]);

  const inRange = (y: number | null) => {
    if (y === null) return windowMode === 'cumulative' && year >= MAX_YEAR;
    if (windowMode === 'window') {
      return y >= year - WINDOW_HALF_SPAN && y <= year + WINDOW_HALF_SPAN;
    }
    return y <= year;
  };

  const activeTowns = useMemo(() => {
    if (!dataset) return [];
    const out = [];
    for (const place of dataset.places) {
      let visibleBirths = 0;
      for (const p of place.people) {
        if (inRange(parseNumYear(p.birthYear))) visibleBirths += 1;
      }
      if (visibleBirths > 0 || place.id === selectedTownId) {
        out.push({ place, visibleBirths: Math.max(visibleBirths, place.id === selectedTownId ? 1 : 0) });
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataset, year, windowMode, selectedTownId]);

  const activeCorridors = useMemo<ActiveCorridor[]>(() => {
    if (!dataset) return [];
    const map = new Map<string, ActiveCorridor>();
    for (const flow of dataset.flows) {
      if (!inRange(flow.year)) continue;
      const key = `${flow.fromId}->${flow.toId}`;
      let entry = map.get(key);
      if (!entry) {
        entry = {
          id: key,
          fromId: flow.fromId,
          toId: flow.toId,
          fromName: flow.fromName,
          toName: flow.toName,
          fromLat: flow.fromLat,
          fromLng: flow.fromLng,
          toLat: flow.toLat,
          toLng: flow.toLng,
          count: 0,
          firstYear: flow.year,
          lastYear: flow.year,
          distanceMiles: flow.distanceMiles,
          moves: [],
          eraYear: flow.year ?? year,
        };
        map.set(key, entry);
      }
      entry.count += 1;
      if (flow.year !== null) {
        if (entry.firstYear === null || flow.year < entry.firstYear) entry.firstYear = flow.year;
        if (entry.lastYear === null || flow.year > entry.lastYear) entry.lastYear = flow.year;
        entry.eraYear = entry.firstYear ?? flow.year;
      }
      entry.moves.push({
        childId: flow.childId,
        childName: flow.childName,
        parentName: flow.parentName,
        year: flow.year,
      });
    }
    return Array.from(map.values())
      .map((c) => ({
        ...c,
        moves: c.moves.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999)),
      }))
      .sort((a, b) => b.count - a.count || b.distanceMiles - a.distanceMiles);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataset, year, windowMode]);

  const stats = useMemo(() => {
    const states = new Set<string>();
    let births = 0;
    for (const t of activeTowns) {
      if (t.place.state) states.add(t.place.state);
      births += t.visibleBirths;
    }
    const moves = activeCorridors.reduce((sum, c) => sum + c.count, 0);
    return { towns: activeTowns.length, births, moves, states: states.size };
  }, [activeTowns, activeCorridors]);

  const selectedTown = useMemo(
    () => (dataset && selectedTownId ? dataset.places.find((p) => p.id === selectedTownId) || null : null),
    [dataset, selectedTownId],
  );

  const selectedCorridor = useMemo(
    () =>
      selectedCorridorId
        ? activeCorridors.find((c) => c.id === selectedCorridorId) ||
          dataset?.corridors.find((c) => c.id === selectedCorridorId) ||
          null
        : null,
    [activeCorridors, dataset, selectedCorridorId],
  );

  const filteredCorridors = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? activeCorridors.filter(
          (c) =>
            c.fromName.toLowerCase().includes(q) ||
            c.toName.toLowerCase().includes(q) ||
            c.moves.some((m) => m.childName.toLowerCase().includes(q) || m.parentName.toLowerCase().includes(q)),
        )
      : activeCorridors;
    return list.slice(0, 40);
  }, [activeCorridors, search]);

  const handleTogglePlay = () => {
    if (playing) {
      setPlaying(false);
    } else {
      if (year >= MAX_YEAR) setYear(PLAY_START_YEAR);
      setPlaying(true);
    }
  };

  const handleSelectTown = (id: string) => {
    setSelectedCorridorId(null);
    setSelectedTownId(id);
    setSidebarOpen(true);
    const place = dataset?.places.find((p) => p.id === id);
    if (place) {
      setFocusBounds({
        coords: [
          [place.lng, place.lat],
          [place.lng, place.lat],
        ],
        seq: Date.now(),
      });
    }
  };

  const handleSelectCorridor = (id: string) => {
    setSelectedTownId(null);
    setSelectedCorridorId(id);
    setSidebarOpen(true);
    const corr =
      activeCorridors.find((c) => c.id === id) ||
      dataset?.corridors.find((c) => c.id === id);
    if (corr) {
      setFocusBounds({
        coords: [
          [corr.fromLng, corr.fromLat],
          [corr.toLng, corr.toLat],
        ],
        seq: Date.now(),
      });
    }
  };

  const fireCamera = (id: CameraPresetId) => {
    setCameraCmd({ id, seq: Date.now() });
  };

  return (
    <div className={`lm-shell ${darkMode ? 'lm-dark' : 'lm-light'}`}>
      <div className="lm-map-wrap">
        <MigrationMap
          towns={activeTowns}
          corridors={activeCorridors}
          showArcs={showArcs}
          showPulses={showPulses}
          showHeatmap={showHeatmap}
          darkMode={darkMode}
          selectedTownId={selectedTownId}
          selectedCorridorId={selectedCorridorId}
          cameraCommand={cameraCmd}
          focusBounds={focusBounds}
          onSelectTown={handleSelectTown}
          onSelectCorridor={handleSelectCorridor}
        />

        {/* Top-left title badge */}
        <header className="lm-title-card">
          <div className="lm-kicker">Lane Family Atlas · 300-Year Time-Lapse</div>
          <h1>Migration Flow Map</h1>
          <div className="lm-subtitle">
            {error
              ? `Error loading data: ${error}`
              : dataset
                ? `${dataset.meta.totalPlaces} canonical towns · ${dataset.meta.totalMoves} parent→child moves`
                : 'Loading Lane migration graph…'}
          </div>
          <div className="lm-era-legend">
            <span><i style={{ background: eraColorForYear(1650) }} />1600s</span>
            <span><i style={{ background: eraColorForYear(1730) }} />1700–1774</span>
            <span><i style={{ background: eraColorForYear(1800) }} />1775–1839</span>
            <span><i style={{ background: eraColorForYear(1870) }} />1840+</span>
          </div>
        </header>

        {/* Camera & layer floating bar */}
        <div className="lm-quick-controls">
          <div className="lm-pill-group" role="group" aria-label="Camera views">
            <button type="button" onClick={() => fireCamera('new-england')}>New England</button>
            <button type="button" onClick={() => fireCamera('transatlantic')}>Transatlantic</button>
            <button type="button" onClick={() => fireCamera('usa')}>Coast-to-Coast</button>
          </div>
          <div className="lm-pill-group" role="group" aria-label="Map layers">
            <button type="button" className={showArcs ? 'is-on' : ''} onClick={() => setShowArcs((v) => !v)}>Arcs</button>
            <button type="button" className={showPulses ? 'is-on' : ''} onClick={() => setShowPulses((v) => !v)}>Pulses</button>
            <button type="button" className={showHeatmap ? 'is-on' : ''} onClick={() => setShowHeatmap((v) => !v)}>Heatmap</button>
            <button type="button" onClick={() => setDarkMode((v) => !v)}>{darkMode ? 'Light' : 'Dark'}</button>
          </div>
          {!sidebarOpen && (
            <button type="button" className="lm-sidebar-reopen" onClick={() => setSidebarOpen(true)}>
              <i className="bi bi-layout-sidebar-reverse" /> Inspector
            </button>
          )}
        </div>

        {/* Bottom time-lapse scrubber */}
        <section className="lm-timeline" aria-label="Migration time-lapse controls">
          <div className="lm-timeline-left">
            <button
              type="button"
              className="lm-play-btn"
              onClick={handleTogglePlay}
              aria-label={playing ? 'Pause time-lapse' : 'Play time-lapse'}
            >
              <i className={`bi ${playing ? 'bi-pause-fill' : 'bi-play-fill'}`} />
            </button>
            <button
              type="button"
              className="lm-icon-btn"
              onClick={() => {
                setPlaying(false);
                setYear(PLAY_START_YEAR);
              }}
              aria-label="Reset to 1630"
              title="Reset to 1630"
            >
              <i className="bi bi-arrow-counterclockwise" />
            </button>
            <div className="lm-year-readout">
              <div className="lm-year-num">{year}</div>
              <div className="lm-year-era">{eraCaptionForYear(year)}</div>
            </div>
          </div>

          <div className="lm-timeline-slider">
            <input
              type="range"
              min={MIN_YEAR}
              max={MAX_YEAR}
              value={year}
              onChange={(e) => {
                setPlaying(false);
                setYear(Number(e.target.value));
              }}
              aria-label="Year scrubber"
            />
            <div className="lm-ticks">
              <span>1600</span>
              <span>1675</span>
              <span>1750</span>
              <span>1825</span>
              <span>1907</span>
            </div>
          </div>

          <div className="lm-timeline-right">
            <div className="lm-seg" role="group" aria-label="Time window mode">
              <button
                type="button"
                className={windowMode === 'cumulative' ? 'is-on' : ''}
                onClick={() => setWindowMode('cumulative')}
              >
                Cumulative
              </button>
              <button
                type="button"
                className={windowMode === 'window' ? 'is-on' : ''}
                onClick={() => setWindowMode('window')}
              >
                ±25 yrs
              </button>
            </div>
            <div className="lm-seg" role="group" aria-label="Playback speed">
              {([1, 2, 4] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={speed === s ? 'is-on' : ''}
                  onClick={() => setSpeed(s)}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Right collapsible inspector sidebar */}
      {sidebarOpen && (
        <aside className="lm-sidebar" aria-label="Migration inspector">
          <div className="lm-sidebar-head">
            <h2>Migration Inspector</h2>
            <button
              type="button"
              className="lm-icon-btn"
              onClick={() => setSidebarOpen(false)}
              aria-label="Collapse inspector"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <div className="lm-kpis">
            <div className="lm-kpi"><strong>{stats.towns}</strong><span>Towns</span></div>
            <div className="lm-kpi"><strong>{stats.births}</strong><span>Births</span></div>
            <div className="lm-kpi"><strong>{stats.moves}</strong><span>Moves</span></div>
            <div className="lm-kpi"><strong>{stats.states}</strong><span>States</span></div>
          </div>

          <div className="lm-search-box">
            <i className="bi bi-search" />
            <input
              type="search"
              placeholder="Filter towns or movers…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {(selectedTown || selectedCorridor) && (
            <div className="lm-detail-card">
              <div className="lm-detail-head">
                <div>
                  <div className="lm-detail-kicker">
                    {selectedTown ? 'Selected town' : 'Selected corridor'}
                  </div>
                  <h3>
                    {selectedTown
                      ? selectedTown.name
                      : `${selectedCorridor?.fromName} → ${selectedCorridor?.toName}`}
                  </h3>
                </div>
                <button
                  type="button"
                  className="lm-icon-btn"
                  onClick={() => {
                    setSelectedTownId(null);
                    setSelectedCorridorId(null);
                  }}
                  aria-label="Close selection"
                >
                  <i className="bi bi-x" />
                </button>
              </div>

              {selectedTown && (
                <>
                  {selectedTown.historicNote && (
                    <p className="lm-detail-note">{selectedTown.historicNote}</p>
                  )}
                  <div className="lm-detail-stats">
                    <span>{selectedTown.birthCount} total births</span>
                    <span>{selectedTown.inboundCount} in · {selectedTown.outboundCount} out</span>
                  </div>
                  <div className="lm-detail-list">
                    {selectedTown.people.slice(0, 60).map((p) => (
                      <a
                        key={p.id}
                        className="lm-person-row"
                        href={`/family/lane-memorial-wall.html?personId=${encodeURIComponent(String(p.id))}`}
                      >
                        <span className="lm-person-name">{p.name}</span>
                        <span className="lm-person-years">
                          {p.birthYear || '?'} – {p.deathYear || '?'}
                        </span>
                      </a>
                    ))}
                  </div>
                </>
              )}

              {selectedCorridor && (
                <>
                  <div className="lm-detail-stats">
                    <span>{selectedCorridor.count} move(s)</span>
                    <span>{selectedCorridor.distanceMiles} mi</span>
                    {selectedCorridor.firstYear && (
                      <span>{selectedCorridor.firstYear}–{selectedCorridor.lastYear}</span>
                    )}
                  </div>
                  <div className="lm-detail-list">
                    {selectedCorridor.moves.map((m) => (
                      <a
                        key={`${m.childId}-${m.parentName}`}
                        className="lm-person-row"
                        href={`/family/lane-memorial-wall.html?personId=${encodeURIComponent(String(m.childId))}`}
                      >
                        <span className="lm-person-name">
                          {m.childName}
                          <small>from {m.parentName}</small>
                        </span>
                        <span className="lm-person-years">{m.year || '?'}</span>
                      </a>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          <div className="lm-section-label">
            Top Corridors {windowMode === 'window' ? `(${year - WINDOW_HALF_SPAN}–${year + WINDOW_HALF_SPAN})` : `(through ${year})`}
          </div>
          <div className="lm-corridor-list">
            {filteredCorridors.length === 0 ? (
              <div className="lm-empty">No migration arcs in this window.</div>
            ) : (
              filteredCorridors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`lm-corridor-row ${c.id === selectedCorridorId ? 'is-active' : ''}`}
                  onClick={() => handleSelectCorridor(c.id)}
                >
                  <div className="lm-corridor-route">
                    <i className="lm-dot" style={{ background: eraColorForYear(c.eraYear) }} />
                    <span>{c.fromName}</span>
                    <span className="lm-arrow">→</span>
                    <span>{c.toName}</span>
                  </div>
                  <div className="lm-corridor-meta">
                    <span>{c.count} move{c.count === 1 ? '' : 's'}</span>
                    <span>{c.distanceMiles} mi</span>
                    {c.firstYear && <span>{c.firstYear}</span>}
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>
      )}
    </div>
  );
}

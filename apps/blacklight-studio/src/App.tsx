import React, { useEffect, useState } from 'react';
import { PIPE_PRESETS, POSTER_PRESETS } from './data/presets';
import { PipeStudio } from './components/PipeStudio';
import { PosterStudio } from './components/PosterStudio';
import { WorkshopGallery } from './components/WorkshopGallery';
import { validateSavedItem } from './lib/studioSpecs';
import type { PipeConfig, PosterConfig, SavedCreation, StudioTab } from './types/studio';

const STORAGE_KEY = 'uvVelvetGlassWorkshopV1';

function loadSavedItems(): SavedCreation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(validateSavedItem);
  } catch {
    return [];
  }
}

export const App: React.FC = () => {
  const [tab, setTab] = useState<StudioTab>('poster');
  const [uvOn, setUvOn] = useState(true);
  const [uvIntensity, setUvIntensity] = useState(0.92);

  const [posterConfig, setPosterConfig] = useState<PosterConfig>(() => ({
    ...POSTER_PRESETS[0],
    palette: { ...POSTER_PRESETS[0].palette },
    strokes: [],
    stamps: [],
  }));

  const [pipeConfig, setPipeConfig] = useState<PipeConfig>(() => ({ ...PIPE_PRESETS[0] }));
  const [pipeSnapshotUrl, setPipeSnapshotUrl] = useState<string | null>(null);
  const [savedItems, setSavedItems] = useState<SavedCreation[]>(() => loadSavedItems());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [savedItems]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const handleSavePoster = (name: string, thumbnail: string, subtitle: string) => {
    const item: SavedCreation = {
      id: `poster-${Date.now()}`,
      kind: 'poster',
      name,
      thumbnail,
      subtitle,
      createdAt: Date.now(),
      config: structuredClone(posterConfig),
    };
    setSavedItems((prev) => [item, ...prev].slice(0, 24));
    showToast(`Saved poster "${name}" to Workshop Shelf`);
  };

  const handleSavePipe = (name: string, thumbnail: string, subtitle: string) => {
    const item: SavedCreation = {
      id: `pipe-${Date.now()}`,
      kind: 'pipe',
      name,
      thumbnail,
      subtitle,
      createdAt: Date.now(),
      config: structuredClone(pipeConfig),
    };
    setSavedItems((prev) => [item, ...prev].slice(0, 24));
    showToast(`Saved pipe "${name}" to Workshop Shelf`);
  };

  const handleSendPipeToPoster = (snapshotDataUrl: string) => {
    setPipeSnapshotUrl(snapshotDataUrl);
    setPosterConfig((prev) => ({
      ...prev,
      presetName: 'Hand-Blown Pipe Dream',
      centerpiece: 'custom-pipe',
      headline: prev.centerpiece === 'custom-pipe' ? prev.headline : 'HEADY GLASS',
      subhead: prev.centerpiece === 'custom-pipe' ? prev.subhead : `${pipeConfig.presetName.toUpperCase()} · UV REACTIVE`,
    }));
    setTab('poster');
    showToast('3D pipe placed onto Blacklight Poster Press');
  };

  const handleLoadItem = (item: SavedCreation) => {
    if (item.kind === 'poster') {
      setPosterConfig(structuredClone(item.config as PosterConfig));
      setTab('poster');
      showToast(`Loaded poster "${item.name}"`);
    } else {
      setPipeConfig(structuredClone(item.config as PipeConfig));
      setTab('pipe');
      showToast(`Loaded pipe "${item.name}"`);
    }
  };

  const handleUseSavedPipeOnPoster = (item: SavedCreation) => {
    setPipeSnapshotUrl(item.thumbnail);
    setPosterConfig((prev) => ({
      ...prev,
      presetName: 'Hand-Blown Pipe Dream',
      centerpiece: 'custom-pipe',
      headline: item.name.toUpperCase().slice(0, 24),
    }));
    setTab('poster');
    showToast(`Featured "${item.name}" on your poster`);
  };

  const handleDeleteItem = (id: string) => {
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
    showToast('Removed from Workshop Shelf');
  };

  return (
    <div className={`uv-app ${uvOn ? 'mode-uv' : 'mode-daylight'}`}>
      <div className="uv-tube-glow" aria-hidden="true" />
      <header className="uv-topbar">
        <div className="uv-brand">
          <div className="uv-brand-mark" aria-hidden="true">
            <i className="bi bi-stars" />
          </div>
          <div>
            <h1>UV Velvet &amp; Glass</h1>
            <p>Black Light Poster Press &amp; 3D Smoking Pipe Forge</p>
          </div>
        </div>

        <nav className="uv-tabs" aria-label="Studio modes">
          <button
            type="button"
            className={tab === 'poster' ? 'active' : ''}
            onClick={() => setTab('poster')}
          >
            <i className="bi bi-palette2" /> Poster Press
          </button>
          <button
            type="button"
            className={tab === 'pipe' ? 'active' : ''}
            onClick={() => setTab('pipe')}
          >
            <i className="bi bi-badge-3d" /> Pipe Forge
          </button>
          <button
            type="button"
            className={tab === 'shelf' ? 'active' : ''}
            onClick={() => setTab('shelf')}
          >
            <i className="bi bi-collection" /> Shelf ({savedItems.length})
          </button>
        </nav>

        <div className="uv-rig-control" aria-label="Blacklight lighting control">
          <button
            type="button"
            className={`uv-power-btn ${uvOn ? 'on' : 'off'}`}
            aria-pressed={uvOn}
            onClick={() => setUvOn((v) => !v)}
          >
            <span className="uv-led" />
            {uvOn ? 'UV 365nm ON' : 'DAYLIGHT'}
          </button>
          <label className="uv-intensity-wrap" title="UV intensity">
            <span>{Math.round(uvIntensity * 100)}%</span>
            <input
              type="range"
              min={0.15}
              max={1}
              step={0.01}
              value={uvIntensity}
              disabled={!uvOn}
              onChange={(e) => setUvIntensity(Number(e.target.value))}
            />
          </label>
        </div>
      </header>

      <main className="uv-main">
        {tab === 'poster' && (
          <PosterStudio
            config={posterConfig}
            onChange={setPosterConfig}
            uvOn={uvOn}
            uvIntensity={uvIntensity}
            pipeSnapshotUrl={pipeSnapshotUrl}
            onSave={handleSavePoster}
            onExportToast={showToast}
            onJumpToPipeForge={() => setTab('pipe')}
          />
        )}

        {tab === 'pipe' && (
          <PipeStudio
            config={pipeConfig}
            onChange={setPipeConfig}
            uvOn={uvOn}
            uvIntensity={uvIntensity}
            onSendToPoster={handleSendPipeToPoster}
            onSave={handleSavePipe}
            onExportToast={showToast}
          />
        )}

        {tab === 'shelf' && (
          <WorkshopGallery
            items={savedItems}
            onLoad={handleLoadItem}
            onUsePipeOnPoster={handleUseSavedPipeOnPoster}
            onDelete={handleDeleteItem}
            onStartPoster={() => setTab('poster')}
            onStartPipe={() => setTab('pipe')}
          />
        )}
      </main>

      {toast && (
        <div className="uv-toast" role="status" aria-live="polite">
          <i className="bi bi-check-circle-fill" /> {toast}
        </div>
      )}
    </div>
  );
};

export default App;

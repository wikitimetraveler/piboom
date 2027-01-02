import React, { useState } from 'react';
import type { SavedCreation } from '../types/studio';

interface WorkshopGalleryProps {
  items: SavedCreation[];
  onLoad: (item: SavedCreation) => void;
  onUsePipeOnPoster: (item: SavedCreation) => void;
  onDelete: (id: string) => void;
  onStartPoster: () => void;
  onStartPipe: () => void;
}

export const WorkshopGallery: React.FC<WorkshopGalleryProps> = ({
  items,
  onLoad,
  onUsePipeOnPoster,
  onDelete,
  onStartPoster,
  onStartPipe,
}) => {
  const [filter, setFilter] = useState<'all' | 'poster' | 'pipe'>('all');

  const filtered = items.filter((item) => (filter === 'all' ? true : item.kind === filter));

  const downloadItem = (item: SavedCreation) => {
    const a = document.createElement('a');
    a.download = `${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${item.kind}.png`;
    a.href = item.thumbnail;
    a.click();
  };

  return (
    <section className="uv-gallery" aria-label="Saved workshop creations">
      <div className="uv-gallery-head">
        <div>
          <h2>Workshop Shelf</h2>
          <p>Saved locally in your browser. Reload any poster or 3D pipe anytime.</p>
        </div>
        <div className="uv-seg">
          <button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
            All ({items.length})
          </button>
          <button
            type="button"
            className={filter === 'poster' ? 'active' : ''}
            onClick={() => setFilter('poster')}
          >
            Posters ({items.filter((i) => i.kind === 'poster').length})
          </button>
          <button
            type="button"
            className={filter === 'pipe' ? 'active' : ''}
            onClick={() => setFilter('pipe')}
          >
            Pipes ({items.filter((i) => i.kind === 'pipe').length})
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="uv-empty-shelf">
          <i className="bi bi-stars" />
          <h3>Your blacklight shelf is empty</h3>
          <p>Design a glowing velvet poster or sculpt a custom 3D pipe and click Save to Shelf.</p>
          <div className="uv-stage-actions">
            <button type="button" className="uv-btn primary" onClick={onStartPoster}>
              Open Poster Press
            </button>
            <button type="button" className="uv-btn secondary" onClick={onStartPipe}>
              Open Pipe Forge
            </button>
          </div>
        </div>
      ) : (
        <div className="uv-shelf-grid">
          {filtered.map((item) => (
            <article key={item.id} className="uv-shelf-card">
              <div className="uv-shelf-thumb">
                <img src={item.thumbnail} alt={item.name} />
                <span className={`uv-kind-badge ${item.kind}`}>
                  {item.kind === 'poster' ? 'Poster' : '3D Pipe'}
                </span>
              </div>
              <div className="uv-shelf-body">
                <h3>{item.name}</h3>
                <p>{item.subtitle}</p>
                <small>{new Date(item.createdAt).toLocaleString()}</small>
              </div>
              <div className="uv-shelf-actions">
                <button type="button" className="uv-btn primary" onClick={() => onLoad(item)}>
                  Load
                </button>
                {item.kind === 'pipe' && (
                  <button
                    type="button"
                    className="uv-btn secondary"
                    onClick={() => onUsePipeOnPoster(item)}
                  >
                    On Poster
                  </button>
                )}
                <button
                  type="button"
                  className="uv-btn ghost"
                  onClick={() => downloadItem(item)}
                  title="Download thumbnail PNG"
                  aria-label="Download PNG"
                >
                  <i className="bi bi-download" />
                </button>
                <button
                  type="button"
                  className="uv-btn ghost danger"
                  onClick={() => onDelete(item.id)}
                  title="Delete saved item"
                  aria-label="Delete item"
                >
                  <i className="bi bi-trash" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

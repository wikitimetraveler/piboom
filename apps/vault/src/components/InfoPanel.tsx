import type { VaultNote } from '../types';

interface InfoPanelProps {
  note: VaultNote;
  onNavigatePath: (path: string) => void;
  onNavigateTarget: (target: string) => void;
  onSearchTag: (tag: string) => void;
}

export default function InfoPanel({
  note,
  onNavigatePath,
  onNavigateTarget,
  onSearchTag,
}: InfoPanelProps) {
  const fmEntries = Object.entries(note.frontmatter?.data || {});

  return (
    <aside className="ip-panel" aria-label="Note details">
      <div className="ip-section">
        <h4>Details</h4>
        <dl className="ip-meta">
          <dt>Path</dt>
          <dd className="ip-break">{note.path}</dd>
          <dt>Type</dt>
          <dd>{note.noteKind}</dd>
          <dt>Size</dt>
          <dd>{note.size.toLocaleString()} B</dd>
          <dt>Modified</dt>
          <dd>{new Date(note.mtimeMs).toLocaleString()}</dd>
        </dl>
      </div>

      {fmEntries.length > 0 && (
        <div className="ip-section">
          <h4>Properties</h4>
          <dl className="ip-meta">
            {fmEntries.map(([key, val]) => (
              <div key={key} className="ip-prop-row">
                <dt>{key}</dt>
                <dd className="ip-break">
                  {Array.isArray(val) ? val.join(', ') : String(val)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {note.tags.length > 0 && (
        <div className="ip-section">
          <h4>Tags ({note.tags.length})</h4>
          <div className="ip-tags">
            {note.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className="ip-tag"
                onClick={() => onSearchTag(`#${tag}`)}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="ip-section">
        <h4>Outgoing Links ({note.outgoingLinks.length})</h4>
        {note.outgoingLinks.length === 0 ? (
          <p className="ip-empty">No outgoing links</p>
        ) : (
          <ul className="ip-list">
            {note.outgoingLinks.map((link, idx) => (
              <li key={`${link.target}-${idx}`}>
                <button
                  type="button"
                  className={`ip-link${link.resolvedPath ? '' : ' is-unresolved'}`}
                  onClick={() =>
                    link.resolvedPath
                      ? onNavigatePath(link.resolvedPath)
                      : onNavigateTarget(link.target)
                  }
                >
                  <i className={`bi ${link.resolvedPath ? 'bi-link-45deg' : 'bi-question-circle'}`} />
                  <span>{link.alias || link.target}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="ip-section">
        <h4>Backlinks ({note.backlinks.length})</h4>
        {note.backlinks.length === 0 ? (
          <p className="ip-empty">No notes link here yet</p>
        ) : (
          <ul className="ip-list">
            {note.backlinks.map((bl) => (
              <li key={bl.path}>
                <button
                  type="button"
                  className="ip-link"
                  onClick={() => onNavigatePath(bl.path)}
                >
                  <i className="bi bi-arrow-return-left" />
                  <span>{bl.name}</span>
                </button>
                {bl.snippet && <p className="ip-snippet">{bl.snippet}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  VaultApiError,
  createFolder,
  createNote,
  fetchNote,
  fetchStatus,
  fetchTree,
  flattenFiles,
  renameEntry,
  resolveNotePath,
  saveNote,
  searchNotes,
  trashEntry,
} from './api';
import type { SearchResult, TreeNode, VaultNote, VaultStatus } from './types';
import VaultTree from './components/VaultTree';
import CodeMirrorEditor from './components/CodeMirrorEditor';
import MarkdownPreview from './components/MarkdownPreview';
import CanvasViewer from './components/CanvasViewer';
import VaultBoard from './components/VaultBoard';
import InfoPanel from './components/InfoPanel';

type ViewMode = 'edit' | 'split' | 'preview';

interface WriteAuth {
  signIn: () => Promise<void>;
}

/** Opens the site's shared login popup, which reloads the page after a correct password. */
async function signInToEdit() {
  const win = window as Window & { FinanceWriteAuth?: WriteAuth };
  if (!win.FinanceWriteAuth) {
    await new Promise<void>((resolve, reject) => {
      const el = document.createElement('script');
      el.src = '/shared/finance-write-auth.js';
      el.onload = () => resolve();
      el.onerror = () => reject(new Error('Could not load the sign-in form'));
      document.head.appendChild(el);
    });
  }
  await win.FinanceWriteAuth?.signIn();
}

type DialogState =
  | { kind: 'new-note'; folder: string; isCanvas: boolean }
  | { kind: 'new-folder'; folder: string }
  | { kind: 'rename'; node: TreeNode }
  | { kind: 'delete'; node: TreeNode }
  | null;

function readQueryNote(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const val = params.get('note');
    return val ? val.trim() : null;
  } catch {
    return null;
  }
}

/** The vault opens as a canvas unless the address points at one note. */
function readBoardMode(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'canvas' || !params.get('note');
}

function writeQueryNote(notePath: string | null) {
  try {
    const url = new URL(window.location.href);
    if (notePath) url.searchParams.set('note', notePath);
    else url.searchParams.delete('note');
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore history API errors
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    document.body.classList.contains('dark-mode')
  );
  const [status, setStatus] = useState<VaultStatus | null>(null);
  const [treeNodes, setTreeNodes] = useState<TreeNode[]>([]);
  const [activeNote, setActiveNote] = useState<VaultNote | null>(null);
  const [draft, setDraft] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [showSidebar, setShowSidebar] = useState<boolean>(true);
  const [showInfo, setShowInfo] = useState<boolean>(true);
  const [boardMode, setBoardMode] = useState<boolean>(readBoardMode);
  const boardSearchRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [noteLoading, setNoteLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string>('');
  const [conflict, setConflict] = useState<{ message: string; currentVersion?: string } | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null);
  const [searching, setSearching] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [dialog, setDialog] = useState<DialogState>(null);
  const [dialogValue, setDialogValue] = useState<string>('');
  const [dialogBusy, setDialogBusy] = useState<boolean>(false);

  const allFiles = useMemo(() => flattenFiles(treeNodes), [treeNodes]);
  const isDirty = activeNote !== null && draft !== activeNote.content;

  // Observe piBoom dark mode class on <body>
  useEffect(() => {
    const sync = () => setDarkMode(document.body.classList.contains('dark-mode'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (boardMode) url.searchParams.set('view', 'canvas');
    else url.searchParams.delete('view');
    window.history.replaceState({}, '', url.toString());
  }, [boardMode]);

  const flashToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? '' : curr));
    }, 2800);
  }, []);

  const handleApiError = useCallback((err: unknown) => {
    if (err instanceof VaultApiError) {
      setErrorMsg(err.message);
      return;
    }
    setErrorMsg(err instanceof Error ? err.message : 'Unexpected vault error');
  }, []);

  const refreshTree = useCallback(async () => {
    const data = await fetchTree();
    setTreeNodes(data.nodes);
    return data.nodes;
  }, []);

  const openNote = useCallback(
    async (notePath: string, opts?: { skipDirtyCheck?: boolean }) => {
      if (!opts?.skipDirtyCheck && activeNote && draft !== activeNote.content) {
        const ok = window.confirm('You have unsaved changes. Discard them and open another file?');
        if (!ok) return false;
      }
      setNoteLoading(true);
      setErrorMsg('');
      setConflict(null);
      try {
        const { note } = await fetchNote(notePath);
        setActiveNote(note);
        setDraft(note.content);
        writeQueryNote(note.path);
        if (note.noteKind === 'canvas') {
          setViewMode('preview');
        }
        return true;
      } catch (err) {
        handleApiError(err);
        return false;
      } finally {
        setNoteLoading(false);
      }
    },
    [activeNote, draft, handleApiError]
  );

  const openFromBoard = useCallback(
    async (notePath: string) => {
      // Reopening the note already being edited must not throw away its draft.
      if (activeNote?.path === notePath || (await openNote(notePath))) setBoardMode(false);
    },
    [activeNote, openNote]
  );

  // Initial vault load
  const loadVault = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const st = await fetchStatus();
      setStatus(st);
      if (!st.writable) setViewMode('preview');
      if (!st.configured) {
        setTreeNodes([]);
        setActiveNote(null);
        return;
      }
      const nodes = await refreshTree();
      const files = flattenFiles(nodes);
      const initialPath = readQueryNote();
      if (initialPath && files.some((f) => f.path === initialPath)) {
        const { note } = await fetchNote(initialPath);
        setActiveNote(note);
        setDraft(note.content);
        if (note.noteKind === 'canvas') setViewMode('preview');
      } else if (files.length > 0 && !activeNote) {
        const firstMd = files.find((f) => f.noteKind === 'markdown') || files[0];
        const { note } = await fetchNote(firstMd.path);
        setActiveNote(note);
        setDraft(note.content);
        writeQueryNote(note.path);
        if (note.noteKind === 'canvas') setViewMode('preview');
      }
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoading(false);
    }
  }, [activeNote, handleApiError, refreshTree]);

  useEffect(() => {
    void loadVault();
    // Load once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  // Ctrl/Cmd+K focuses vault search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (boardMode) {
          boardSearchRef.current?.focus();
          return;
        }
        setShowSidebar(true);
        window.setTimeout(() => searchInputRef.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [boardMode]);

  // Debounced full-text search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults(null);
      setSearching(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await searchNotes(trimmed);
        if (!cancelled) setSearchResults(res.results);
      } catch (err) {
        if (!cancelled) handleApiError(err);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery, handleApiError]);

  const handleSave = useCallback(
    async (forceOverwrite = false) => {
      if (!activeNote || saving) return;
      if (!forceOverwrite && draft === activeNote.content) {
        flashToast('No changes to save');
        return;
      }
      setSaving(true);
      setErrorMsg('');
      try {
        const { note } = await saveNote(
          activeNote.path,
          draft,
          forceOverwrite ? undefined : activeNote.version
        );
        setActiveNote(note);
        setDraft(note.content);
        setConflict(null);
        flashToast(`Saved ${note.name}`);
        await refreshTree().catch(() => {});
      } catch (err) {
        if (err instanceof VaultApiError && err.code === 'CONFLICT') {
          setConflict({
            message: err.message,
            currentVersion: err.currentVersion,
          });
          return;
        }
        handleApiError(err);
      } finally {
        setSaving(false);
      }
    },
    [activeNote, draft, flashToast, handleApiError, refreshTree, saving]
  );

  const handleNavigateWikilink = useCallback(
    async (target: string) => {
      const resolved = resolveNotePath(target, allFiles);
      if (resolved) {
        await openNote(resolved);
        return;
      }
      // Offer creating missing wikilink target
      const hasExt = /\.(md|markdown|canvas|txt)$/i.test(target);
      const suggested = hasExt ? target : `${target}.md`;
      setDialog({ kind: 'new-note', folder: '', isCanvas: suggested.endsWith('.canvas') });
      setDialogValue(suggested);
    },
    [allFiles, openNote]
  );

  const openDialog = (next: DialogState, initialValue = '') => {
    setDialog(next);
    setDialogValue(initialValue);
    setErrorMsg('');
  };

  const submitDialog = async () => {
    if (!dialog || dialogBusy) return;
    setDialogBusy(true);
    setErrorMsg('');
    try {
      if (dialog.kind === 'new-note') {
        let name = dialogValue.trim().replace(/^\/+/, '');
        if (!name) return;
        if (!/\.(md|markdown|txt|canvas)$/i.test(name)) {
          name += dialog.isCanvas ? '.canvas' : '.md';
        }
        const targetPath = dialog.folder && !name.includes('/') ? `${dialog.folder}/${name}` : name;
        const { note } = await createNote(targetPath);
        await refreshTree();
        setActiveNote(note);
        setDraft(note.content);
        writeQueryNote(note.path);
        setConflict(null);
        setViewMode(note.noteKind === 'canvas' ? 'split' : 'edit');
        setBoardMode(false);
        flashToast(`Created ${note.name}`);
      } else if (dialog.kind === 'new-folder') {
        const name = dialogValue.trim().replace(/^\/+/, '');
        if (!name) return;
        const targetPath = dialog.folder && !name.includes('/') ? `${dialog.folder}/${name}` : name;
        await createFolder(targetPath);
        await refreshTree();
        flashToast(`Created folder ${targetPath}`);
      } else if (dialog.kind === 'rename') {
        const nextPath = dialogValue.trim();
        if (!nextPath) return;
        const res = await renameEntry(dialog.node.path, nextPath);
        await refreshTree();
        if (activeNote) {
          if (activeNote.path === res.from) {
            await openNote(res.to, { skipDirtyCheck: true });
          } else if (res.isDirectory && activeNote.path.startsWith(`${res.from}/`)) {
            const moved = `${res.to}${activeNote.path.slice(res.from.length)}`;
            await openNote(moved, { skipDirtyCheck: true });
          }
        }
        flashToast(`Renamed to ${res.to}`);
      } else if (dialog.kind === 'delete') {
        const res = await trashEntry(dialog.node.path);
        const nodes = await refreshTree();
        if (
          activeNote &&
          (activeNote.path === res.deleted ||
            (res.isDirectory && activeNote.path.startsWith(`${res.deleted}/`)))
        ) {
          setActiveNote(null);
          setDraft('');
          writeQueryNote(null);
          const remaining = flattenFiles(nodes);
          if (remaining.length > 0) {
            await openNote(remaining[0].path, { skipDirtyCheck: true });
          }
        }
        flashToast(`Moved to ${res.trashedTo}`);
      }
      setDialog(null);
      setDialogValue('');
    } catch (err) {
      handleApiError(err);
    } finally {
      setDialogBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="vault-state-screen">
        <div className="vault-door-mark" aria-hidden="true" />
        <i className="bi bi-arrow-repeat vault-spin" />
        <p>Turning the vault dial...</p>
      </div>
    );
  }

  if (!status?.configured) {
    return (
      <div className="vault-state-screen">
        <div className="vault-state-card">
          <i className="bi bi-folder-x vault-state-icon" />
          <h1>Vault not configured</h1>
          <p>{status?.reason || 'Set OBSIDIAN_VAULT_DIR to your Obsidian vault directory.'}</p>
          <div className="vault-setup-box">
            <strong>Local (.env)</strong>
            <code>OBSIDIAN_VAULT_DIR=C:\path\to\your-vault</code>
            <strong>Render</strong>
            <span>Mount a persistent disk or synced folder and set <code>OBSIDIAN_VAULT_DIR</code> in the Render environment.</span>
          </div>
          <button type="button" className="vault-btn-secondary" onClick={() => void loadVault()}>
            <i className="bi bi-arrow-clockwise" /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`vault-shell${darkMode ? ' is-dark' : ''}${status.writable ? '' : ' is-readonly'}`}>
      {/* Sidebar */}
      {showSidebar && !boardMode && (
        <aside className="vault-sidebar">
          <div className="vault-sidebar-head">
            <div className="vault-brand" title={status.vaultName}>
              <span className="vault-door-mark vault-door-mark--sm" aria-hidden="true" />
              <span>{status.vaultName || 'Vault'}</span>
            </div>
            <div className="vault-sidebar-actions">
              <button
                type="button"
                className="vault-icon-btn vault-create"
                title="New Markdown note"
                onClick={() => openDialog({ kind: 'new-note', folder: '', isCanvas: false }, '')}
              >
                <i className="bi bi-file-earmark-plus" />
              </button>
              <button
                type="button"
                className="vault-icon-btn vault-create"
                title="New Canvas"
                onClick={() => openDialog({ kind: 'new-note', folder: '', isCanvas: true }, '')}
              >
                <i className="bi bi-diagram-3" />
              </button>
              <button
                type="button"
                className="vault-icon-btn vault-create"
                title="New folder"
                onClick={() => openDialog({ kind: 'new-folder', folder: '' }, '')}
              >
                <i className="bi bi-folder-plus" />
              </button>
              <button
                type="button"
                className="vault-icon-btn"
                title="Refresh vault tree"
                onClick={() => void refreshTree().then(() => flashToast('Vault refreshed')).catch(handleApiError)}
              >
                <i className="bi bi-arrow-clockwise" />
              </button>
            </div>
          </div>

          <div className="vault-search-box">
            <i className="bi bi-search" />
            <input
              ref={searchInputRef}
              type="search"
              placeholder="Search notes... (Ctrl+K)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="vault-clear-btn"
                onClick={() => setSearchQuery('')}
                title="Clear search"
              >
                <i className="bi bi-x" />
              </button>
            )}
          </div>

          <div className="vault-sidebar-scroll">
            {searchResults !== null ? (
              <div className="vs-results">
                <div className="vs-heading">
                  {searching
                    ? 'Searching...'
                    : `${searchResults.length} result${searchResults.length === 1 ? '' : 's'}`}
                </div>
                {searchResults.map((res) => (
                  <button
                    key={res.path}
                    type="button"
                    className={`vs-item${activeNote?.path === res.path ? ' is-active' : ''}`}
                    onClick={() => void openNote(res.path)}
                  >
                    <div className="vs-item-title">
                      <i
                        className={`bi ${res.noteKind === 'canvas' ? 'bi-diagram-3' : 'bi-file-earmark-text'}`}
                      />
                      <span>{res.path}</span>
                    </div>
                    {res.matches.map((m, i) => (
                      <div key={i} className="vs-snippet">
                        <span className="vs-line">L{m.line}</span>
                        <span>{m.text}</span>
                      </div>
                    ))}
                  </button>
                ))}
                {!searching && searchResults.length === 0 && (
                  <p className="vs-empty">No matching notes or canvases.</p>
                )}
              </div>
            ) : (
              <VaultTree
                nodes={treeNodes}
                activePath={activeNote?.path || null}
                onSelect={(p) => void openNote(p)}
                onRename={(node) => openDialog({ kind: 'rename', node }, node.path)}
                onDelete={(node) => openDialog({ kind: 'delete', node }, node.path)}
                onNewInFolder={(folder) =>
                  openDialog({ kind: 'new-note', folder, isCanvas: false }, '')
                }
              />
            )}
          </div>

          <div className="vault-sidebar-foot">
            <span>{status.markdownCount} notes</span>
            <span>·</span>
            <span>{status.canvasCount} canvases</span>
            {!status.writable && <span className="vault-badge-ro">Read-only</span>}
          </div>
        </aside>
      )}

      {/* Main workspace */}
      <main className="vault-main">
        <header className="vault-topbar">
          <div className="vault-topbar-left">
            {!boardMode && (
              <button
                type="button"
                className="vault-icon-btn"
                onClick={() => setShowSidebar((v) => !v)}
                title="Toggle file sidebar"
              >
                <i className="bi bi-layout-sidebar" />
              </button>
            )}
            <div className="vault-title-wrap">
              {boardMode ? (
                <>
                  <span className="vault-door-mark vault-door-mark--sm" aria-hidden="true" />
                  <span className="vault-note-path">{status.vaultName || 'Vault'}</span>
                </>
              ) : activeNote ? (
                <>
                  <i
                    className={`bi ${activeNote.noteKind === 'canvas' ? 'bi-diagram-3' : 'bi-file-earmark-text'}`}
                  />
                  <span className="vault-note-path" title={activeNote.path}>
                    {activeNote.path}
                  </span>
                  {isDirty && <span className="vault-dirty-dot" title="Unsaved changes">●</span>}
                </>
              ) : (
                <span className="vault-note-path vault-muted">Select or create a note</span>
              )}
            </div>
          </div>

          <div className="vault-topbar-right">
            <div className="vault-mode-group" role="group" aria-label="Vault view">
              <button
                type="button"
                className={boardMode ? 'is-active' : ''}
                aria-pressed={boardMode}
                onClick={() => setBoardMode(true)}
              >
                Canvas
              </button>
              <button
                type="button"
                className={boardMode ? '' : 'is-active'}
                aria-pressed={!boardMode}
                onClick={() => setBoardMode(false)}
              >
                Notes
              </button>
            </div>
            {status.signInToEdit && (
              <button
                type="button"
                className="vault-btn-primary vault-btn-sm"
                onClick={() => void signInToEdit().catch(handleApiError)}
              >
                Sign in to edit
              </button>
            )}
            {boardMode && !status.signInToEdit && (
              <button
                type="button"
                className="vault-btn-primary vault-btn-sm"
                disabled={!status.writable}
                onClick={() => openDialog({ kind: 'new-note', folder: '', isCanvas: false }, '')}
              >
                <i className="bi bi-plus-lg" /> New note
              </button>
            )}
            {!boardMode && activeNote && (
              <>
                <div className="vault-mode-group" role="group" aria-label="View mode">
                  <button
                    type="button"
                    className={viewMode === 'edit' ? 'is-active' : ''}
                    onClick={() => setViewMode('edit')}
                  >
                    {activeNote.noteKind === 'canvas' ? 'JSON' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    className={viewMode === 'split' ? 'is-active' : ''}
                    onClick={() => setViewMode('split')}
                  >
                    Split
                  </button>
                  <button
                    type="button"
                    className={viewMode === 'preview' ? 'is-active' : ''}
                    onClick={() => setViewMode('preview')}
                  >
                    {activeNote.noteKind === 'canvas' ? 'Canvas' : 'Preview'}
                  </button>
                </div>

                {!status.signInToEdit && <button
                  type="button"
                  className="vault-btn-primary vault-btn-sm"
                  disabled={saving || !isDirty || !status.writable}
                  onClick={() => void handleSave(false)}
                  title="Save note (Ctrl/Cmd+S)"
                >
                  <i className={`bi ${saving ? 'bi-arrow-repeat vault-spin' : 'bi-floppy'}`} />
                  <span>{saving ? 'Saving' : 'Save'}</span>
                </button>}
              </>
            )}

            {!boardMode && (
              <button
                type="button"
                className={`vault-icon-btn${showInfo ? ' is-active' : ''}`}
                onClick={() => setShowInfo((v) => !v)}
                title="Toggle details & backlinks"
              >
                <i className="bi bi-layout-sidebar-reverse" />
              </button>
            )}
          </div>
        </header>

        {errorMsg && (
          <div className="vault-banner vault-banner-error">
            <span>{errorMsg}</span>
            <button type="button" onClick={() => setErrorMsg('')}>
              <i className="bi bi-x" />
            </button>
          </div>
        )}

        {conflict && (
          <div className="vault-banner vault-banner-warn">
            <span>
              <i className="bi bi-exclamation-triangle" /> This file changed on disk since you opened it.
            </span>
            <div className="vault-banner-actions">
              <button
                type="button"
                className="vault-btn-secondary vault-btn-sm"
                onClick={() => activeNote && void openNote(activeNote.path, { skipDirtyCheck: true })}
              >
                Reload from disk
              </button>
              <button
                type="button"
                className="vault-btn-primary vault-btn-sm"
                onClick={() => void handleSave(true)}
              >
                Overwrite disk
              </button>
            </div>
          </div>
        )}

        {boardMode ? (
          <VaultBoard
            files={allFiles}
            vaultName={status.vaultName}
            searchRef={boardSearchRef}
            onOpenNote={(p) => void openFromBoard(p)}
          />
        ) : (
        <div className={`vault-workspace mode-${viewMode}`}>
          {!activeNote ? (
            <div className="vault-empty-editor">
              <i className="bi bi-journal-richtext" />
              <h2>Open a note or canvas</h2>
              <p>Pick a file from the left tree, search with Ctrl+K, or create a new note.</p>
            </div>
          ) : noteLoading ? (
            <div className="vault-empty-editor">
              <i className="bi bi-arrow-repeat vault-spin" />
              <p>Loading {activeNote.name}...</p>
            </div>
          ) : (
            <>
              {(viewMode === 'edit' || viewMode === 'split') && (
                <section className="vault-pane vault-editor-pane">
                  <CodeMirrorEditor
                    value={draft}
                    noteKind={activeNote.noteKind}
                    darkMode={false}
                    readOnly={!status.writable}
                    onChange={setDraft}
                    onSave={() => void handleSave(false)}
                  />
                </section>
              )}

              {(viewMode === 'preview' || viewMode === 'split') && (
                <section className="vault-pane vault-preview-pane">
                  {activeNote.noteKind === 'canvas' ? (
                    <CanvasViewer
                      rawContent={draft}
                      onNavigateFile={(target) => void handleNavigateWikilink(target)}
                    />
                  ) : (
                    <MarkdownPreview
                      content={draft}
                      frontmatter={activeNote.frontmatter?.data}
                      onNavigateWikilink={(target) => void handleNavigateWikilink(target)}
                    />
                  )}
                </section>
              )}
            </>
          )}

          {showInfo && activeNote && (
            <InfoPanel
              note={activeNote}
              onNavigatePath={(p) => void openNote(p)}
              onNavigateTarget={(t) => void handleNavigateWikilink(t)}
              onSearchTag={(tag) => {
                setShowSidebar(true);
                setSearchQuery(tag);
              }}
            />
          )}
        </div>
        )}
      </main>

      {toastMsg && <div className="vault-toast">{toastMsg}</div>}

      {/* Action dialog */}
      {dialog && (
        <div className="vault-modal-backdrop" onClick={() => !dialogBusy && setDialog(null)}>
          <div className="vault-modal" onClick={(e) => e.stopPropagation()}>
            <h3>
              {dialog.kind === 'new-note' && (dialog.isCanvas ? 'New Canvas' : 'New Note')}
              {dialog.kind === 'new-folder' && 'New Folder'}
              {dialog.kind === 'rename' && `Rename ${dialog.node.name}`}
              {dialog.kind === 'delete' && `Move "${dialog.node.name}" to .trash?`}
            </h3>

            {dialog.kind === 'delete' ? (
              <p className="vault-modal-text">
                This moves <code>{dialog.node.path}</code> into <code>.trash/</code> inside your
                vault so you can restore it later.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitDialog();
                }}
              >
                <input
                  type="text"
                  autoFocus
                  className="vault-modal-input"
                  placeholder={
                    dialog.kind === 'new-note'
                      ? dialog.isCanvas
                        ? 'Boards/My Board.canvas'
                        : 'Projects/New Note.md'
                      : dialog.kind === 'new-folder'
                        ? 'Projects/Ideas'
                        : dialog.node.path
                  }
                  value={dialogValue}
                  onChange={(e) => setDialogValue(e.target.value)}
                />
                {dialog.kind === 'new-note' && dialog.folder && (
                  <p className="vault-modal-hint">Will be created inside <code>{dialog.folder}/</code></p>
                )}
              </form>
            )}

            <div className="vault-modal-actions">
              <button
                type="button"
                className="vault-btn-secondary"
                disabled={dialogBusy}
                onClick={() => setDialog(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={dialog.kind === 'delete' ? 'vault-btn-danger' : 'vault-btn-primary'}
                disabled={dialogBusy}
                onClick={() => void submitDialog()}
              >
                {dialog.kind === 'delete'
                  ? 'Move to .trash'
                  : dialog.kind === 'rename'
                    ? 'Rename'
                    : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

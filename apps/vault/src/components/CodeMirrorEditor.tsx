import { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  placeholder,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { bracketMatching, defaultHighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { markdown } from '@codemirror/lang-markdown';
import { json } from '@codemirror/lang-json';
import { oneDark } from '@codemirror/theme-one-dark';
import type { NoteKind } from '../types';

interface CodeMirrorEditorProps {
  value: string;
  noteKind: NoteKind;
  darkMode: boolean;
  readOnly?: boolean;
  onChange: (next: string) => void;
  onSave: () => void;
}

const lightTheme = EditorView.theme({
  '&': {
    backgroundColor: '#ffffff',
    color: '#1e293b',
  },
  '.cm-gutters': {
    backgroundColor: '#f8fafc',
    color: '#94a3b8',
    borderRight: '1px solid rgba(74, 144, 164, 0.14)',
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(74, 144, 164, 0.06)',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'rgba(74, 144, 164, 0.1)',
    color: '#334155',
  },
  '.cm-cursor': {
    borderLeftColor: '#4a90a4',
  },
});

const baseLayout = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '14px',
  },
  '.cm-scroller': {
    fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    lineHeight: '1.65',
    overflow: 'auto',
    padding: '8px 0',
  },
  '.cm-content': {
    padding: '4px 16px 64px',
  },
  '&.cm-focused': {
    outline: 'none',
  },
});

export default function CodeMirrorEditor({
  value,
  noteKind,
  darkMode,
  readOnly = false,
  onChange,
  onSave,
}: CodeMirrorEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onSaveRef = useRef(onSave);
  const themeCompRef = useRef(new Compartment());
  const langCompRef = useRef(new Compartment());
  const readOnlyCompRef = useRef(new Compartment());
  const internalUpdateRef = useRef(false);

  onChangeRef.current = onChange;
  onSaveRef.current = onSave;

  const langExtension = (kind: NoteKind) => {
    if (kind === 'canvas') return json();
    if (kind === 'markdown') return markdown();
    return [];
  };

  const themeExtension = (isDark: boolean) =>
    isDark
      ? [oneDark]
      : [lightTheme, syntaxHighlighting(defaultHighlightStyle, { fallback: true })];

  useEffect(() => {
    if (!containerRef.current) return;

    const saveBinding = keymap.of([
      {
        key: 'Mod-s',
        run: () => {
          onSaveRef.current();
          return true;
        },
      },
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        baseLayout,
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        drawSelection(),
        history(),
        bracketMatching(),
        highlightSelectionMatches(),
        EditorView.lineWrapping,
        placeholder('Start writing...'),
        themeCompRef.current.of(themeExtension(darkMode)),
        langCompRef.current.of(langExtension(noteKind)),
        readOnlyCompRef.current.of(EditorState.readOnly.of(readOnly)),
        saveBinding,
        keymap.of([...defaultKeymap, ...historyKeymap, ...searchKeymap, indentWithTab]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !internalUpdateRef.current) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Intentionally initialize once per mount; subsequent prop changes reconfigure compartments.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reconfigure theme when piBoom dark mode toggles
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: themeCompRef.current.reconfigure(themeExtension(darkMode)),
    });
  }, [darkMode]);

  // Reconfigure language mode when switching between Markdown / Canvas JSON / text
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: langCompRef.current.reconfigure(langExtension(noteKind)),
    });
  }, [noteKind]);

  // Reconfigure readOnly state
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: readOnlyCompRef.current.reconfigure(EditorState.readOnly.of(readOnly)),
    });
  }, [readOnly]);

  // Sync external document updates (note switch, reload from disk) without clobbering typing
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current === value) return;
    internalUpdateRef.current = true;
    view.dispatch({
      changes: { from: 0, to: current.length, insert: value },
    });
    internalUpdateRef.current = false;
  }, [value]);

  return <div ref={containerRef} className="cm-host" />;
}

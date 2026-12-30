import { useState } from 'react';
import type { TreeNode } from '../types';

interface VaultTreeProps {
  nodes: TreeNode[];
  activePath: string | null;
  onSelect: (path: string) => void;
  onRename: (node: TreeNode) => void;
  onDelete: (node: TreeNode) => void;
  onNewInFolder: (folderPath: string) => void;
}

function fileIcon(node: TreeNode): string {
  if (node.noteKind === 'canvas') return 'bi-diagram-3';
  if (node.noteKind === 'markdown') return 'bi-file-earmark-text';
  return 'bi-file-earmark';
}

interface TreeBranchProps extends Omit<VaultTreeProps, 'nodes'> {
  node: TreeNode;
  depth: number;
  expanded: Set<string>;
  toggleFolder: (folderPath: string) => void;
}

function TreeBranch({
  node,
  depth,
  expanded,
  toggleFolder,
  activePath,
  onSelect,
  onRename,
  onDelete,
  onNewInFolder,
}: TreeBranchProps) {
  if (node.kind === 'folder') {
    const isOpen = expanded.has(node.path);
    return (
      <div className="vt-branch">
        <div
          className="vt-row vt-folder"
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
          role="button"
          tabIndex={0}
          onClick={() => toggleFolder(node.path)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleFolder(node.path);
            }
          }}
        >
          <i className={`bi ${isOpen ? 'bi-chevron-down' : 'bi-chevron-right'} vt-caret`} />
          <i className={`bi ${isOpen ? 'bi-folder2-open' : 'bi-folder2'} vt-icon vt-icon-folder`} />
          <span className="vt-label" title={node.path}>{node.name}</span>
          <span className="vt-actions" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="vt-act-btn"
              title="New note in folder"
              onClick={() => onNewInFolder(node.path)}
            >
              <i className="bi bi-file-plus" />
            </button>
            <button
              type="button"
              className="vt-act-btn"
              title="Rename folder"
              onClick={() => onRename(node)}
            >
              <i className="bi bi-pencil" />
            </button>
            <button
              type="button"
              className="vt-act-btn vt-act-danger"
              title="Move folder to .trash"
              onClick={() => onDelete(node)}
            >
              <i className="bi bi-trash" />
            </button>
          </span>
        </div>
        {isOpen && node.children && (
          <div className="vt-children">
            {node.children.map((child) => (
              <TreeBranch
                key={child.path}
                node={child}
                depth={depth + 1}
                expanded={expanded}
                toggleFolder={toggleFolder}
                activePath={activePath}
                onSelect={onSelect}
                onRename={onRename}
                onDelete={onDelete}
                onNewInFolder={onNewInFolder}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  const isActive = activePath === node.path;
  const displayName = node.ext === '.md' ? node.name.slice(0, -3) : node.name;

  return (
    <div
      className={`vt-row vt-file${isActive ? ' is-active' : ''}`}
      style={{ paddingLeft: `${depth * 14 + 24}px` }}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(node.path)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(node.path);
        }
      }}
    >
      <i
        className={`bi ${fileIcon(node)} vt-icon${node.noteKind === 'canvas' ? ' vt-icon-canvas' : ''}`}
      />
      <span className="vt-label" title={node.path}>{displayName}</span>
      <span className="vt-actions" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="vt-act-btn"
          title="Rename"
          onClick={() => onRename(node)}
        >
          <i className="bi bi-pencil" />
        </button>
        <button
          type="button"
          className="vt-act-btn vt-act-danger"
          title="Move to .trash"
          onClick={() => onDelete(node)}
        >
          <i className="bi bi-trash" />
        </button>
      </span>
    </div>
  );
}

export default function VaultTree({
  nodes,
  activePath,
  onSelect,
  onRename,
  onDelete,
  onNewInFolder,
}: VaultTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    for (const node of nodes) {
      if (node.kind === 'folder') initial.add(node.path);
    }
    return initial;
  });

  const toggleFolder = (folderPath: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(folderPath)) next.delete(folderPath);
      else next.add(folderPath);
      return next;
    });
  };

  if (!nodes.length) {
    return (
      <div className="vt-empty">
        <i className="bi bi-journal-text" />
        <p>No notes or canvases yet.</p>
      </div>
    );
  }

  return (
    <nav className="vt-root" aria-label="Vault files">
      {nodes.map((node) => (
        <TreeBranch
          key={node.path}
          node={node}
          depth={0}
          expanded={expanded}
          toggleFolder={toggleFolder}
          activePath={activePath}
          onSelect={onSelect}
          onRename={onRename}
          onDelete={onDelete}
          onNewInFolder={onNewInFolder}
        />
      ))}
    </nav>
  );
}

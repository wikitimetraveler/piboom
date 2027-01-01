import type { SearchResult, TreeNode, VaultGraph, VaultNote, VaultStatus } from './types';

export class VaultApiError extends Error {
  status: number;
  code: string;
  currentVersion?: string;

  constructor(
    message: string,
    status: number,
    code = 'VAULT_ERROR',
    currentVersion?: string
  ) {
    super(message);
    this.name = 'VaultApiError';
    this.status = status;
    this.code = code;
    this.currentVersion = currentVersion;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    data = {};
  }

  if (!res.ok || data.success === false) {
    throw new VaultApiError(
      String(data.error || `Request failed (${res.status})`),
      res.status,
      String(data.code || 'VAULT_ERROR'),
      typeof data.currentVersion === 'string' ? data.currentVersion : undefined
    );
  }

  return data as T;
}

export function fetchStatus(): Promise<VaultStatus & { success: true }> {
  return request('/api/obsidian/status');
}

export function fetchTree(): Promise<{
  success: true;
  vaultName: string;
  fileCount: number;
  nodes: TreeNode[];
}> {
  return request('/api/obsidian/tree');
}

export function fetchGraph(): Promise<VaultGraph & { success: true }> {
  return request('/api/obsidian/graph');
}

export function fetchNote(notePath: string): Promise<{ success: true; note: VaultNote }> {
  return request(`/api/obsidian/note?path=${encodeURIComponent(notePath)}`);
}

export function createNote(
  notePath: string,
  content?: string
): Promise<{ success: true; note: VaultNote }> {
  return request('/api/obsidian/note', {
    method: 'POST',
    body: JSON.stringify({ path: notePath, content }),
  });
}

export function saveNote(
  notePath: string,
  content: string,
  expectedVersion?: string
): Promise<{ success: true; note: VaultNote }> {
  return request('/api/obsidian/note', {
    method: 'PUT',
    body: JSON.stringify({ path: notePath, content, expectedVersion }),
  });
}

export function createFolder(folderPath: string): Promise<{
  success: true;
  folder: { path: string; name: string };
}> {
  return request('/api/obsidian/folder', {
    method: 'POST',
    body: JSON.stringify({ path: folderPath }),
  });
}

export function renameEntry(
  from: string,
  to: string
): Promise<{ success: true; from: string; to: string; isDirectory: boolean }> {
  return request('/api/obsidian/note/rename', {
    method: 'PATCH',
    body: JSON.stringify({ from, to }),
  });
}

export function trashEntry(notePath: string): Promise<{
  success: true;
  deleted: string;
  trashedTo: string;
  isDirectory: boolean;
}> {
  return request(`/api/obsidian/note?path=${encodeURIComponent(notePath)}`, {
    method: 'DELETE',
  });
}

export function searchNotes(query: string): Promise<{
  success: true;
  query: string;
  results: SearchResult[];
}> {
  return request(`/api/obsidian/search?q=${encodeURIComponent(query)}&limit=60`);
}

export function flattenFiles(nodes: TreeNode[]): TreeNode[] {
  const out: TreeNode[] = [];
  for (const node of nodes) {
    if (node.kind === 'file') out.push(node);
    else if (node.children) out.push(...flattenFiles(node.children));
  }
  return out;
}

export function resolveNotePath(target: string, allFiles: TreeNode[]): string | null {
  const clean = target.trim().replace(/\\/g, '/').replace(/^\/+/, '');
  if (!clean) return null;
  const lower = clean.toLowerCase();
  const hasKnownExt = /\.(md|markdown|canvas|txt)$/i.test(lower);
  const lowerMd = hasKnownExt ? lower : `${lower}.md`;

  const exact = allFiles.find(
    (f) => f.path.toLowerCase() === lower || f.path.toLowerCase() === lowerMd
  );
  if (exact) return exact.path;

  const base = lowerMd.split('/').pop() || lowerMd;
  const byBase = allFiles.find((f) => f.name.toLowerCase() === base);
  return byBase ? byBase.path : null;
}

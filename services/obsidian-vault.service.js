/**
 * Obsidian Vault filesystem service — safe browse, search, read, write, rename, trash,
 * plus frontmatter, tags, [[wikilinks]] / backlinks, and JSON Canvas (.canvas) parsing.
 * Development work by David Lane
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { config } from '../config/index.js';

export const ALLOWED_EXTENSIONS = new Set(['.md', '.markdown', '.txt', '.canvas']);
export const MAX_NOTE_BYTES = 2 * 1024 * 1024;
export const DEFAULT_CANVAS_CONTENT = JSON.stringify({ nodes: [], edges: [] }, null, 2) + '\n';

const IGNORED_DIRS = new Set(['.obsidian', '.trash', '.git', 'node_modules']);

let vaultDirOverride = null;

export function setVaultDirForTests(dir) {
  vaultDirOverride = dir ? path.resolve(dir) : null;
}

export function getVaultDir() {
  if (vaultDirOverride) return vaultDirOverride;
  if (process.env.OBSIDIAN_VAULT_DIR && process.env.OBSIDIAN_VAULT_DIR.trim()) {
    return path.resolve(process.env.OBSIDIAN_VAULT_DIR.trim());
  }
  return config.obsidianVaultDir || '';
}

export function makeError(code, message, extra = {}) {
  const err = new Error(message || code);
  err.code = code;
  Object.assign(err, extra);
  return err;
}

function toPosixPath(rel) {
  return String(rel || '').split(path.sep).join('/');
}

export function computeVersion(content) {
  return crypto.createHash('sha256').update(String(content ?? ''), 'utf8').digest('hex');
}

export function classifyNoteKind(relPath) {
  const ext = path.extname(String(relPath || '')).toLowerCase();
  if (ext === '.canvas') return 'canvas';
  if (ext === '.md' || ext === '.markdown') return 'markdown';
  return 'text';
}

export function isAllowedExtension(filePath) {
  return ALLOWED_EXTENSIONS.has(path.extname(String(filePath || '')).toLowerCase());
}

/**
 * Validates and normalizes a client-supplied relative vault path.
 * Blocks absolute paths, drive letters, null bytes, traversal segments, and dotfiles.
 */
export function normalizeRelativePath(raw, { allowEmpty = false } = {}) {
  const input = String(raw ?? '').trim().replace(/\\/g, '/');
  if (!input) {
    if (allowEmpty) return '';
    throw makeError('INVALID_PATH', 'Path is required');
  }
  if (input.includes('\0')) {
    throw makeError('INVALID_PATH', 'Path contains invalid characters');
  }
  if (input.startsWith('/') || /^[a-zA-Z]:/.test(input)) {
    throw makeError('FORBIDDEN_PATH', 'Absolute paths are not allowed');
  }
  const trimmed = input.replace(/^\/+|\/+$/g, '');
  const segments = trimmed.split('/').filter(Boolean);
  if (!segments.length) {
    if (allowEmpty) return '';
    throw makeError('INVALID_PATH', 'Path is required');
  }
  for (const seg of segments) {
    if (seg === '.' || seg === '..') {
      throw makeError('FORBIDDEN_PATH', 'Path traversal is not allowed');
    }
    if (seg.startsWith('.') || IGNORED_DIRS.has(seg)) {
      throw makeError('FORBIDDEN_PATH', 'Hidden and system folders cannot be accessed');
    }
    if (/[<>:"|?*\x00-\x1f]/.test(seg)) {
      throw makeError('INVALID_PATH', 'Path contains disallowed characters');
    }
  }
  return segments.join('/');
}

function isInsideRoot(rootReal, candidatePath) {
  const rel = path.relative(rootReal, candidatePath);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

async function resolveVaultRoot() {
  const dir = getVaultDir();
  if (!dir) {
    throw makeError('VAULT_NOT_CONFIGURED', 'OBSIDIAN_VAULT_DIR is not configured');
  }
  let stat;
  try {
    stat = await fs.stat(dir);
  } catch (err) {
    if (err?.code === 'ENOENT') {
      throw makeError('VAULT_NOT_FOUND', `Vault directory does not exist: ${dir}`);
    }
    throw err;
  }
  if (!stat.isDirectory()) {
    throw makeError('VAULT_NOT_FOUND', 'OBSIDIAN_VAULT_DIR is not a directory');
  }
  const rootReal = await fs.realpath(dir);
  return { dir, rootReal };
}

/**
 * Resolves a vault-relative path and guards against symlink escapes.
 * For non-existent targets, walks up to the nearest existing ancestor and verifies its realpath.
 */
async function resolveSafeTarget(rootReal, rawRelPath, { allowEmpty = false } = {}) {
  const rel = normalizeRelativePath(rawRelPath, { allowEmpty });
  const abs = rel ? path.resolve(rootReal, ...rel.split('/')) : rootReal;
  if (!isInsideRoot(rootReal, abs)) {
    throw makeError('FORBIDDEN_PATH', 'Path escapes vault root');
  }

  let cursor = abs;
  while (true) {
    try {
      const real = await fs.realpath(cursor);
      if (!isInsideRoot(rootReal, real)) {
        throw makeError('FORBIDDEN_PATH', 'Symlink escapes vault root');
      }
      return { rel, abs, exists: cursor === abs };
    } catch (err) {
      if (err?.code === 'FORBIDDEN_PATH') throw err;
      if (err?.code !== 'ENOENT') throw err;
      const parent = path.dirname(cursor);
      if (parent === cursor || !isInsideRoot(rootReal, parent)) {
        throw makeError('FORBIDDEN_PATH', 'Path escapes vault root');
      }
      cursor = parent;
    }
  }
}

function stripCodeBlocks(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/`[^`\n]*`/g, ' ');
}

/**
 * Parses leading YAML frontmatter block cleanly without adding a YAML dependency.
 */
export function parseFrontmatter(content) {
  const text = String(content ?? '');
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!match) {
    return { raw: '', data: {}, body: text };
  }
  const raw = match[1];
  const body = text.slice(match[0].length);
  const data = {};
  const lines = raw.split(/\r?\n/);
  let currentKey = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const listItem = /^\s*-\s+(.+)$/.exec(line);
    if (listItem && currentKey) {
      const val = listItem[1].trim().replace(/^['"]|['"]$/g, '');
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(val);
      continue;
    }
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kv) {
      currentKey = null;
      continue;
    }
    const key = kv[1];
    let val = kv[2].trim();
    currentKey = key;

    if (!val) {
      data[key] = [];
    } else if (val.startsWith('[') && val.endsWith(']')) {
      const inner = val.slice(1, -1).trim();
      data[key] = inner
        ? inner.split(',').map((item) => item.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
        : [];
    } else if (/^(true|false)$/i.test(val)) {
      data[key] = val.toLowerCase() === 'true';
    } else if (/^-?\d+(\.\d+)?$/.test(val)) {
      data[key] = Number(val);
    } else {
      data[key] = val.replace(/^['"]|['"]$/g, '');
    }
  }

  return { raw, data, body };
}

export function extractTags(content, frontmatterData = {}) {
  const tags = new Set();
  const fmTags = frontmatterData?.tags ?? frontmatterData?.tag;
  if (Array.isArray(fmTags)) {
    for (const t of fmTags) {
      const clean = String(t || '').trim().replace(/^#/, '');
      if (clean) tags.add(clean);
    }
  } else if (typeof fmTags === 'string' && fmTags.trim()) {
    for (const t of fmTags.split(/[,\s]+/)) {
      const clean = t.trim().replace(/^#/, '');
      if (clean) tags.add(clean);
    }
  }

  const body = stripCodeBlocks(parseFrontmatter(content).body);
  const re = /(^|[\s(\[{,;])#([A-Za-z][A-Za-z0-9_/-]*)/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    tags.add(m[2]);
  }
  return Array.from(tags).sort((a, b) => a.localeCompare(b));
}

export function extractWikilinks(content) {
  const body = stripCodeBlocks(parseFrontmatter(content).body);
  const re = /(!)?\[\[([^\]\n]+)\]\]/g;
  const seen = new Set();
  const links = [];
  let m;
  while ((m = re.exec(body)) !== null) {
    const isEmbed = Boolean(m[1]);
    if (isEmbed) continue;
    const rawInner = m[2].trim();
    if (!rawInner) continue;
    const [targetPart, aliasPart] = rawInner.split('|');
    const [pathPart, headingPart] = (targetPart || '').split('#');
    const target = (pathPart || '').trim();
    if (!target) continue;
    const heading = headingPart ? headingPart.trim() : null;
    const alias = aliasPart ? aliasPart.trim() : null;
    const key = `${target.toLowerCase()}::${heading || ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    links.push({ target, heading, alias });
  }
  return links;
}

export function parseCanvas(content) {
  try {
    const parsed = JSON.parse(String(content ?? ''));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { valid: false, error: 'Canvas root must be a JSON object', nodes: [], edges: [] };
    }
    const nodes = Array.isArray(parsed.nodes) ? parsed.nodes : [];
    const edges = Array.isArray(parsed.edges) ? parsed.edges : [];
    return { valid: true, nodes, edges };
  } catch (err) {
    return { valid: false, error: err?.message || 'Invalid canvas JSON', nodes: [], edges: [] };
  }
}

function resolveWikilinkTarget(target, allFiles) {
  const clean = String(target || '').trim().replace(/\\/g, '/').replace(/^\/+/, '');
  if (!clean) return null;
  const lower = clean.toLowerCase();
  const lowerMd = lower.endsWith('.md') || lower.endsWith('.canvas') || lower.endsWith('.txt')
    ? lower
    : `${lower}.md`;

  const exact = allFiles.find((p) => p.toLowerCase() === lower || p.toLowerCase() === lowerMd);
  if (exact) return exact;

  const targetBase = path.posix.basename(lowerMd);
  const byBase = allFiles.find((p) => path.posix.basename(p.toLowerCase()) === targetBase);
  return byBase || null;
}

async function walkVault(rootReal, currentAbs = rootReal, relPrefix = '', flatFiles = []) {
  const dirents = await fs.readdir(currentAbs, { withFileTypes: true });
  const folders = [];
  const files = [];

  for (const dirent of dirents) {
    const name = dirent.name;
    if (!name || name.startsWith('.') || IGNORED_DIRS.has(name)) continue;
    const abs = path.join(currentAbs, name);
    const rel = relPrefix ? `${relPrefix}/${name}` : name;

    // Guard against symlinks pointing outside the vault root
    if (dirent.isSymbolicLink()) {
      let real;
      try {
        real = await fs.realpath(abs);
      } catch {
        continue;
      }
      if (!isInsideRoot(rootReal, real)) continue;
      let stat;
      try {
        stat = await fs.stat(real);
      } catch {
        continue;
      }
      if (stat.isDirectory()) {
        const children = await walkVault(rootReal, abs, rel, flatFiles);
        folders.push({ name, path: rel, kind: 'folder', children });
      } else if (stat.isFile() && isAllowedExtension(name)) {
        flatFiles.push(rel);
        files.push({
          name,
          path: rel,
          kind: 'file',
          ext: path.extname(name).toLowerCase(),
          noteKind: classifyNoteKind(name),
          size: stat.size,
          mtimeMs: Math.round(stat.mtimeMs),
        });
      }
      continue;
    }

    if (dirent.isDirectory()) {
      const children = await walkVault(rootReal, abs, rel, flatFiles);
      folders.push({ name, path: rel, kind: 'folder', children });
    } else if (dirent.isFile() && isAllowedExtension(name)) {
      const stat = await fs.stat(abs);
      flatFiles.push(rel);
      files.push({
        name,
        path: rel,
        kind: 'file',
        ext: path.extname(name).toLowerCase(),
        noteKind: classifyNoteKind(name),
        size: stat.size,
        mtimeMs: Math.round(stat.mtimeMs),
      });
    }
  }

  folders.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  files.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  return [...folders, ...files];
}

async function listAllVaultFiles(rootReal) {
  const flatFiles = [];
  await walkVault(rootReal, rootReal, '', flatFiles);
  return flatFiles;
}

async function atomicWriteFile(absPath, content) {
  const dir = path.dirname(absPath);
  const tmpName = `.piboom-tmp-${crypto.randomBytes(6).toString('hex')}`;
  const tmpPath = path.join(dir, tmpName);
  try {
    await fs.writeFile(tmpPath, content, 'utf8');
    await fs.rename(tmpPath, absPath);
  } catch (err) {
    await fs.unlink(tmpPath).catch(() => {});
    throw err;
  }
}

export async function getVaultStatus() {
  const configuredDir = getVaultDir();
  if (!configuredDir) {
    return {
      configured: false,
      writable: false,
      vaultName: '',
      fileCount: 0,
      markdownCount: 0,
      canvasCount: 0,
      reason: 'OBSIDIAN_VAULT_DIR is not set on this server.',
    };
  }
  let rootReal;
  try {
    ({ rootReal } = await resolveVaultRoot());
  } catch (err) {
    return {
      configured: false,
      writable: false,
      vaultName: path.basename(configuredDir),
      fileCount: 0,
      markdownCount: 0,
      canvasCount: 0,
      reason: err.message,
    };
  }

  let writable = true;
  try {
    await fs.access(rootReal, fs.constants.W_OK);
  } catch {
    writable = false;
  }

  const allFiles = await listAllVaultFiles(rootReal);
  let markdownCount = 0;
  let canvasCount = 0;
  for (const rel of allFiles) {
    const ext = path.extname(rel).toLowerCase();
    if (ext === '.canvas') canvasCount += 1;
    else if (ext === '.md' || ext === '.markdown') markdownCount += 1;
  }

  return {
    configured: true,
    writable,
    vaultName: path.basename(rootReal),
    fileCount: allFiles.length,
    markdownCount,
    canvasCount,
  };
}

/** Every file path in a tree from getVaultTree. */
export function flattenVaultTree(nodes) {
  return nodes.flatMap((n) => (n.kind === 'folder' ? flattenVaultTree(n.children) : [n.path]));
}

export async function getVaultTree() {
  const { rootReal } = await resolveVaultRoot();
  const flatFiles = [];
  const nodes = await walkVault(rootReal, rootReal, '', flatFiles);
  return {
    vaultName: path.basename(rootReal),
    fileCount: flatFiles.length,
    nodes,
  };
}

/** First lines of a note's own text, without Markdown syntax, headings, tables, or quoted banners. */
export function noteExcerpt(content, max = 140) {
  const lines = parseFrontmatter(content).body.replace(/```[\s\S]*?(```|$)/g, '').split(/\r?\n/);
  const text = lines
    .filter((line) => line.trim() && !/^\s*(#{1,6}\s|>|\||---+\s*$|<!--|%%)/.test(line))
    .slice(0, 4)
    .join(' ')
    .replace(/!?\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/!?\[\[([^\]]+)\]\]/g, '$1')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*`>]+/g, '')
    .replace(/(^|\s)-\s+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/**
 * Cards and links for the whole-vault canvas. `files` is [{ path, content }]; a null content
 * (too large, or removed mid-scan) still gets a card. `links` holds [fromIndex, toIndex] pairs.
 */
export function buildVaultGraph(vaultName, files) {
  // Same precedence as resolveWikilinkTarget, indexed so a large vault stays quick.
  const byPath = new Map();
  const byBase = new Map();
  files.forEach((file, i) => {
    const lower = file.path.toLowerCase();
    const base = path.posix.basename(lower);
    if (!byPath.has(lower)) byPath.set(lower, i);
    if (!byBase.has(base)) byBase.set(base, i);
  });
  const resolveIndex = (target) => {
    const lower = String(target || '').trim().replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
    if (!lower) return undefined;
    const lowerMd = /\.(md|canvas|txt)$/.test(lower) ? lower : `${lower}.md`;
    return byPath.get(lower) ?? byPath.get(lowerMd) ?? byBase.get(path.posix.basename(lowerMd));
  };

  const links = [];
  const nodes = files.map(({ path: rel, content }, from) => {
    const noteKind = classifyNoteKind(rel);
    const isCanvas = noteKind === 'canvas';
    const text = content ?? '';
    const targets = isCanvas
      ? parseCanvas(text)
          .nodes.filter((n) => n?.type === 'file' && typeof n.file === 'string')
          .map((n) => n.file)
      : extractWikilinks(text).map((link) => link.target);
    const seen = new Set([from]);
    for (const target of targets) {
      const to = resolveIndex(target);
      if (to === undefined || seen.has(to)) continue;
      seen.add(to);
      links.push([from, to]);
    }
    return {
      path: rel,
      name: path.posix.basename(rel, path.extname(rel)),
      noteKind,
      tags: isCanvas ? [] : extractTags(text, parseFrontmatter(text).data),
      excerpt: isCanvas ? '' : noteExcerpt(text),
    };
  });
  return { vaultName, nodes, links };
}

export async function getVaultGraph() {
  const { rootReal } = await resolveVaultRoot();
  const allFiles = await listAllVaultFiles(rootReal);
  const readOne = async (rel) => {
    try {
      const abs = path.resolve(rootReal, ...rel.split('/'));
      const stat = await fs.stat(abs);
      return { path: rel, content: stat.size > MAX_NOTE_BYTES ? null : await fs.readFile(abs, 'utf8') };
    } catch {
      return { path: rel, content: null };
    }
  };
  const files = [];
  for (let i = 0; i < allFiles.length; i += 50) {
    files.push(...(await Promise.all(allFiles.slice(i, i + 50).map(readOne))));
  }
  return buildVaultGraph(path.basename(rootReal), files);
}

/** The backlink entry when `content` links to `targetRel`, otherwise null. */
export function matchBacklink(fileRel, content, targetRel) {
  const targetBase = path.posix.basename(targetRel, path.extname(targetRel)).toLowerCase();
  const targetNoExt = targetRel.slice(0, targetRel.length - path.extname(targetRel).length).toLowerCase();
  const matched = extractWikilinks(content).some((link) => {
    const clean = link.target.toLowerCase().replace(/\\/g, '/').replace(/^\/+/, '');
    const cleanNoExt = clean.replace(/\.(md|markdown|canvas|txt)$/i, '');
    return (
      clean === targetRel.toLowerCase() ||
      cleanNoExt === targetNoExt ||
      path.posix.basename(cleanNoExt) === targetBase
    );
  });
  if (!matched) return null;
  const line = content
    .split(/\r?\n/)
    .find((l) => l.includes('[[') && l.toLowerCase().includes(targetBase));
  return {
    path: fileRel,
    name: path.posix.basename(fileRel, path.extname(fileRel)),
    snippet: line ? line.trim().slice(0, 160) : '',
  };
}

async function findBacklinks(rootReal, targetRel, allFiles) {
  const backlinks = [];
  for (const fileRel of allFiles) {
    if (fileRel === targetRel || classifyNoteKind(fileRel) !== 'markdown') continue;
    const abs = path.resolve(rootReal, ...fileRel.split('/'));
    try {
      const stat = await fs.stat(abs);
      if (stat.size > MAX_NOTE_BYTES) continue;
      const hit = matchBacklink(fileRel, await fs.readFile(abs, 'utf8'), targetRel);
      if (hit) backlinks.push(hit);
    } catch {
      continue;
    }
  }
  return backlinks.sort((a, b) => a.path.localeCompare(b.path));
}

/** The note shape the API returns, whichever store the text came from. */
export function buildNotePayload({ rel, content, size, mtimeMs, allFiles, backlinks }) {
  const noteKind = classifyNoteKind(rel);
  let frontmatter = { raw: '', data: {} };
  let tags = [];
  let outgoingLinks = [];
  let canvas = null;

  if (noteKind === 'canvas') {
    canvas = parseCanvas(content);
    // Include file nodes from canvas as outgoing links for convenience
    const fileNodes = canvas.nodes.filter((n) => n && n.type === 'file' && typeof n.file === 'string');
    outgoingLinks = fileNodes.map((n) => ({
      target: n.file,
      heading: null,
      alias: null,
      resolvedPath: resolveWikilinkTarget(n.file, allFiles),
    }));
  } else {
    const parsed = parseFrontmatter(content);
    frontmatter = { raw: parsed.raw, data: parsed.data };
    tags = extractTags(content, parsed.data);
    outgoingLinks = extractWikilinks(content).map((link) => ({
      ...link,
      resolvedPath: resolveWikilinkTarget(link.target, allFiles),
    }));
  }

  return {
    path: rel,
    name: path.posix.basename(rel),
    ext: path.extname(rel).toLowerCase(),
    noteKind,
    content,
    version: computeVersion(content),
    size,
    mtimeMs,
    frontmatter,
    tags,
    outgoingLinks,
    backlinks,
    ...(canvas ? { canvas } : {}),
  };
}

export async function readNote(rawRelPath) {
  const { rootReal } = await resolveVaultRoot();
  const { rel, abs } = await resolveSafeTarget(rootReal, rawRelPath);
  if (!isAllowedExtension(rel)) {
    throw makeError('UNSUPPORTED_EXTENSION', 'Only .md, .markdown, .txt, and .canvas files can be opened');
  }

  let stat;
  try {
    stat = await fs.stat(abs);
  } catch (err) {
    if (err?.code === 'ENOENT') throw makeError('NOTE_NOT_FOUND', `Note not found: ${rel}`);
    throw err;
  }
  if (!stat.isFile()) {
    throw makeError('NOTE_NOT_FOUND', `Path is not a file: ${rel}`);
  }
  if (stat.size > MAX_NOTE_BYTES) {
    throw makeError('FILE_TOO_LARGE', 'File exceeds the 2 MB editing limit');
  }

  const content = await fs.readFile(abs, 'utf8');
  const allFiles = await listAllVaultFiles(rootReal);
  return buildNotePayload({
    rel,
    content,
    size: stat.size,
    mtimeMs: Math.round(stat.mtimeMs),
    allFiles,
    backlinks: await findBacklinks(rootReal, rel, allFiles),
  });
}

/** Starting text for a new note when the caller sends none. */
export function defaultNoteContent(rel) {
  return classifyNoteKind(rel) === 'canvas'
    ? DEFAULT_CANVAS_CONTENT
    : `# ${path.posix.basename(rel, path.extname(rel))}\n\n`;
}

export async function createNote({ path: rawRelPath, content }) {
  const { rootReal } = await resolveVaultRoot();
  const rel = normalizeRelativePath(rawRelPath);
  if (!isAllowedExtension(rel)) {
    throw makeError('UNSUPPORTED_EXTENSION', 'Allowed extensions: .md, .markdown, .txt, .canvas');
  }
  const { abs } = await resolveSafeTarget(rootReal, rel);

  let existing = null;
  try {
    existing = await fs.stat(abs);
  } catch (err) {
    if (err?.code !== 'ENOENT') throw err;
  }
  if (existing) {
    throw makeError('CONFLICT', `A file already exists at ${rel}`);
  }

  const body = typeof content === 'string' ? content : defaultNoteContent(rel);

  if (Buffer.byteLength(body, 'utf8') > MAX_NOTE_BYTES) {
    throw makeError('FILE_TOO_LARGE', 'File exceeds the 2 MB editing limit');
  }

  await fs.mkdir(path.dirname(abs), { recursive: true });
  // Re-verify realpath after creating parent directories
  const parentReal = await fs.realpath(path.dirname(abs));
  if (!isInsideRoot(rootReal, parentReal)) {
    throw makeError('FORBIDDEN_PATH', 'Parent folder escapes vault root');
  }

  await atomicWriteFile(abs, body);
  return readNote(rel);
}

export async function updateNote({ path: rawRelPath, content, expectedVersion }) {
  if (typeof content !== 'string') {
    throw makeError('INVALID_CONTENT', 'content must be a string');
  }
  if (Buffer.byteLength(content, 'utf8') > MAX_NOTE_BYTES) {
    throw makeError('FILE_TOO_LARGE', 'File exceeds the 2 MB editing limit');
  }

  const { rootReal } = await resolveVaultRoot();
  const { rel, abs } = await resolveSafeTarget(rootReal, rawRelPath);
  if (!isAllowedExtension(rel)) {
    throw makeError('UNSUPPORTED_EXTENSION', 'Allowed extensions: .md, .markdown, .txt, .canvas');
  }

  let stat;
  try {
    stat = await fs.stat(abs);
  } catch (err) {
    if (err?.code === 'ENOENT') throw makeError('NOTE_NOT_FOUND', `Note not found: ${rel}`);
    throw err;
  }
  if (!stat.isFile()) {
    throw makeError('NOTE_NOT_FOUND', `Path is not a file: ${rel}`);
  }

  const currentContent = await fs.readFile(abs, 'utf8');
  const currentVersion = computeVersion(currentContent);
  if (expectedVersion && expectedVersion !== currentVersion) {
    throw makeError('CONFLICT', 'Note was modified outside this editor', {
      currentVersion,
      currentMtimeMs: Math.round(stat.mtimeMs),
    });
  }

  await atomicWriteFile(abs, content);
  return readNote(rel);
}

export async function createFolder(rawRelPath) {
  const { rootReal } = await resolveVaultRoot();
  const { rel, abs } = await resolveSafeTarget(rootReal, rawRelPath);
  await fs.mkdir(abs, { recursive: true });
  const real = await fs.realpath(abs);
  if (!isInsideRoot(rootReal, real)) {
    throw makeError('FORBIDDEN_PATH', 'Folder escapes vault root');
  }
  return { path: rel, name: path.posix.basename(rel) };
}

export async function renameEntry({ from, to }) {
  const { rootReal } = await resolveVaultRoot();
  const src = await resolveSafeTarget(rootReal, from);
  const dst = await resolveSafeTarget(rootReal, to);

  if (src.rel === dst.rel) {
    throw makeError('INVALID_PATH', 'Source and destination paths are identical');
  }
  if (dst.rel.startsWith(`${src.rel}/`)) {
    throw makeError('INVALID_PATH', 'Cannot move a folder inside itself');
  }

  let srcStat;
  try {
    srcStat = await fs.stat(src.abs);
  } catch (err) {
    if (err?.code === 'ENOENT') throw makeError('NOTE_NOT_FOUND', `Not found: ${src.rel}`);
    throw err;
  }

  if (srcStat.isFile() && !isAllowedExtension(dst.rel)) {
    throw makeError('UNSUPPORTED_EXTENSION', 'Allowed extensions: .md, .markdown, .txt, .canvas');
  }

  try {
    await fs.stat(dst.abs);
    throw makeError('CONFLICT', `Destination already exists: ${dst.rel}`);
  } catch (err) {
    if (err?.code === 'CONFLICT') throw err;
    if (err?.code !== 'ENOENT') throw err;
  }

  await fs.mkdir(path.dirname(dst.abs), { recursive: true });
  await fs.rename(src.abs, dst.abs);
  return { from: src.rel, to: dst.rel, isDirectory: srcStat.isDirectory() };
}

/**
 * Moves a note or folder into `<vault>/.trash/` instead of permanently deleting it.
 */
export async function deleteEntry(rawRelPath) {
  const { rootReal } = await resolveVaultRoot();
  const { rel, abs } = await resolveSafeTarget(rootReal, rawRelPath);

  let stat;
  try {
    stat = await fs.stat(abs);
  } catch (err) {
    if (err?.code === 'ENOENT') throw makeError('NOTE_NOT_FOUND', `Not found: ${rel}`);
    throw err;
  }

  const trashRoot = path.join(rootReal, '.trash');
  let trashTarget = path.join(trashRoot, ...rel.split('/'));
  try {
    await fs.stat(trashTarget);
    const ext = path.extname(trashTarget);
    const base = ext ? trashTarget.slice(0, -ext.length) : trashTarget;
    trashTarget = `${base}-${Date.now()}${ext}`;
  } catch (err) {
    if (err?.code !== 'ENOENT') throw err;
  }

  await fs.mkdir(path.dirname(trashTarget), { recursive: true });
  await fs.rename(abs, trashTarget);
  return {
    deleted: rel,
    trashedTo: toPosixPath(path.relative(rootReal, trashTarget)),
    isDirectory: stat.isDirectory(),
  };
}

/** Search result for one file, or null when neither its path nor its text matches. */
export function matchSearch(rel, content, needle) {
  const nameMatch = rel.toLowerCase().includes(needle);
  const matches = [];
  const lines = String(content ?? '').split(/\r?\n/);
  for (let i = 0; i < lines.length && matches.length < 3; i += 1) {
    if (lines[i].toLowerCase().includes(needle)) {
      matches.push({ line: i + 1, text: lines[i].trim().slice(0, 180) });
    }
  }
  if (!nameMatch && !matches.length) return null;
  return {
    path: rel,
    name: path.posix.basename(rel),
    noteKind: classifyNoteKind(rel),
    nameMatch,
    matches,
  };
}

export async function searchVault(rawQuery, { limit = 50 } = {}) {
  const query = String(rawQuery || '').trim();
  if (!query) return { query: '', results: [] };
  const maxResults = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const needle = query.toLowerCase();

  const { rootReal } = await resolveVaultRoot();
  const allFiles = await listAllVaultFiles(rootReal);
  const results = [];

  for (const rel of allFiles) {
    if (results.length >= maxResults) break;
    const abs = path.resolve(rootReal, ...rel.split('/'));
    let content = '';
    try {
      const stat = await fs.stat(abs);
      if (stat.size <= MAX_NOTE_BYTES) content = await fs.readFile(abs, 'utf8');
    } catch {
      // Ignore transient read errors during search
    }
    const hit = matchSearch(rel, content, needle);
    if (hit) results.push(hit);
  }

  results.sort((a, b) => Number(b.nameMatch) - Number(a.nameMatch) || a.path.localeCompare(b.path));
  return { query, results };
}

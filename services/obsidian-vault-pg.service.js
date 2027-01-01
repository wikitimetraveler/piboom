/**
 * Obsidian Vault stored in Postgres, for servers without the vault folder (the live site).
 * Same functions and return shapes as obsidian-vault.service.js, which reads a local folder.
 * Notes arrive with `npm run push:vault` (scripts/tools/push-vault.mjs).
 * Development work by David Lane
 */
import path from 'node:path';
import { getPool } from './database.service.js';
import {
  MAX_NOTE_BYTES,
  buildNotePayload,
  buildVaultGraph,
  classifyNoteKind,
  computeVersion,
  defaultNoteContent,
  isAllowedExtension,
  makeError,
  matchBacklink,
  matchSearch,
  normalizeRelativePath,
} from './obsidian-vault.service.js';

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS obsidian_vault_notes (
    path TEXT PRIMARY KEY,
    content TEXT NOT NULL,
    version TEXT NOT NULL,
    size INTEGER NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  'CREATE TABLE IF NOT EXISTS obsidian_vault_folders (path TEXT PRIMARY KEY)',
  `CREATE TABLE IF NOT EXISTS obsidian_vault_trash (
    id BIGSERIAL PRIMARY KEY,
    path TEXT NOT NULL,
    content TEXT NOT NULL,
    deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  // What the last push wrote, so the next one can tell website edits from older copies.
  'CREATE TABLE IF NOT EXISTS obsidian_vault_pushed (path TEXT PRIMARY KEY, version TEXT NOT NULL)',
];

const GRAPH_TTL_MS = 60_000;

let poolOverride = null;
let schemaReady = null;
let graphCache = null;

/** Uses this pool instead of the server's own (the push script and tests). */
export function setVaultPool(pool) {
  poolOverride = pool;
  schemaReady = null;
  graphCache = null;
}

async function createSchema(db) {
  for (const sql of SCHEMA) await db.query(sql);
}

async function getDb() {
  const db = poolOverride || getPool();
  if (!db) throw makeError('VAULT_NOT_CONFIGURED', 'The vault database is not available');
  schemaReady ||= createSchema(db).catch((err) => {
    schemaReady = null;
    throw err;
  });
  await schemaReady;
  return db;
}

const vaultName = () => (process.env.OBSIDIAN_VAULT_NAME || '').trim() || 'DevConnect';
const byteSize = (content) => Buffer.byteLength(content, 'utf8');

function assertNotePath(raw, message) {
  const rel = normalizeRelativePath(raw);
  if (!isAllowedExtension(rel)) throw makeError('UNSUPPORTED_EXTENSION', message);
  return rel;
}

function assertContent(content) {
  if (typeof content !== 'string') throw makeError('INVALID_CONTENT', 'content must be a string');
  if (content.includes('\0')) throw makeError('INVALID_CONTENT', 'Notes cannot contain null characters');
  if (byteSize(content) > MAX_NOTE_BYTES) {
    throw makeError('FILE_TOO_LARGE', 'File exceeds the 2 MB editing limit');
  }
}

async function listPaths(db) {
  const { rows } = await db.query('SELECT path FROM obsidian_vault_notes ORDER BY path');
  return rows.map((r) => r.path);
}

/** Nested folder tree in the same order the folder-backed vault uses. */
export function buildTree(files, folders = []) {
  const root = { children: [], byName: new Map() };
  const folderAt = (segments) => {
    let node = root;
    segments.forEach((name, i) => {
      if (!node.byName.has(name)) {
        const child = {
          name,
          path: segments.slice(0, i + 1).join('/'),
          kind: 'folder',
          children: [],
          byName: new Map(),
        };
        node.byName.set(name, child);
        node.children.push(child);
      }
      node = node.byName.get(name);
    });
    return node;
  };
  for (const folder of folders) folderAt(folder.split('/'));
  for (const file of files) {
    const segments = file.path.split('/');
    const name = segments.pop();
    folderAt(segments).children.push({
      name,
      path: file.path,
      kind: 'file',
      ext: path.posix.extname(name).toLowerCase(),
      noteKind: classifyNoteKind(name),
      size: Number(file.size) || 0,
      mtimeMs: new Date(file.updated_at).getTime(),
    });
  }
  const finish = (node) => {
    delete node.byName;
    node.children.sort(
      (a, b) =>
        Number(a.kind === 'file') - Number(b.kind === 'file') ||
        a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    );
    node.children.filter((c) => c.kind === 'folder').forEach(finish);
    return node.children;
  };
  return finish(root);
}

export async function getVaultStatus() {
  const paths = await listPaths(await getDb());
  const count = (kind) => paths.filter((p) => classifyNoteKind(p) === kind).length;
  return {
    configured: true,
    writable: true,
    vaultName: vaultName(),
    fileCount: paths.length,
    markdownCount: count('markdown'),
    canvasCount: count('canvas'),
  };
}

export async function getVaultTree() {
  const db = await getDb();
  const notes = await db.query('SELECT path, size, updated_at FROM obsidian_vault_notes');
  const folders = await db.query('SELECT path FROM obsidian_vault_folders');
  return {
    vaultName: vaultName(),
    fileCount: notes.rows.length,
    nodes: buildTree(notes.rows, folders.rows.map((r) => r.path)),
  };
}

export async function getVaultGraph() {
  if (graphCache && graphCache.expires > Date.now()) return graphCache.graph;
  const db = await getDb();
  const { rows } = await db.query('SELECT path, content FROM obsidian_vault_notes ORDER BY path');
  const graph = buildVaultGraph(vaultName(), rows);
  graphCache = { graph, expires: Date.now() + GRAPH_TTL_MS };
  return graph;
}

async function findBacklinks(db, rel) {
  const base = path.posix.basename(rel, path.posix.extname(rel)).toLowerCase();
  const { rows } = await db.query(
    `SELECT path, content FROM obsidian_vault_notes
     WHERE path <> $1 AND strpos(content, '[[') > 0 AND strpos(lower(content), $2) > 0
     ORDER BY path`,
    [rel, base]
  );
  return rows
    .filter((r) => classifyNoteKind(r.path) === 'markdown')
    .map((r) => matchBacklink(r.path, r.content, rel))
    .filter(Boolean);
}

export async function readNote(rawPath) {
  const db = await getDb();
  const rel = assertNotePath(
    rawPath,
    'Only .md, .markdown, .txt, and .canvas files can be opened'
  );
  const { rows } = await db.query(
    'SELECT content, size, updated_at FROM obsidian_vault_notes WHERE path = $1',
    [rel]
  );
  if (!rows.length) throw makeError('NOTE_NOT_FOUND', `Note not found: ${rel}`);
  return buildNotePayload({
    rel,
    content: rows[0].content,
    size: rows[0].size,
    mtimeMs: new Date(rows[0].updated_at).getTime(),
    allFiles: await listPaths(db),
    backlinks: await findBacklinks(db, rel),
  });
}

export async function createNote({ path: rawPath, content }) {
  const db = await getDb();
  const rel = assertNotePath(rawPath, 'Allowed extensions: .md, .markdown, .txt, .canvas');
  const body = typeof content === 'string' ? content : defaultNoteContent(rel);
  assertContent(body);
  const { rows } = await db.query(
    `INSERT INTO obsidian_vault_notes (path, content, version, size) VALUES ($1, $2, $3, $4)
     ON CONFLICT (path) DO NOTHING RETURNING path`,
    [rel, body, computeVersion(body), byteSize(body)]
  );
  if (!rows.length) throw makeError('CONFLICT', `A file already exists at ${rel}`);
  graphCache = null;
  return readNote(rel);
}

export async function updateNote({ path: rawPath, content, expectedVersion }) {
  assertContent(content);
  const db = await getDb();
  const rel = assertNotePath(rawPath, 'Allowed extensions: .md, .markdown, .txt, .canvas');
  const { rows } = await db.query(
    `UPDATE obsidian_vault_notes SET content = $2, version = $3, size = $4, updated_at = NOW()
     WHERE path = $1 AND ($5::text IS NULL OR version = $5::text) RETURNING path`,
    [rel, content, computeVersion(content), byteSize(content), expectedVersion || null]
  );
  if (!rows.length) {
    const current = await db.query(
      'SELECT version, updated_at FROM obsidian_vault_notes WHERE path = $1',
      [rel]
    );
    if (!current.rows.length) throw makeError('NOTE_NOT_FOUND', `Note not found: ${rel}`);
    throw makeError('CONFLICT', 'Note was modified outside this editor', {
      currentVersion: current.rows[0].version,
      currentMtimeMs: new Date(current.rows[0].updated_at).getTime(),
    });
  }
  graphCache = null;
  return readNote(rel);
}

export async function createFolder(rawPath) {
  const db = await getDb();
  const rel = normalizeRelativePath(rawPath);
  await db.query('INSERT INTO obsidian_vault_folders (path) VALUES ($1) ON CONFLICT DO NOTHING', [rel]);
  return { path: rel, name: path.posix.basename(rel) };
}

/** 'file', 'folder', or null when nothing is stored at this path. */
async function entryKind(db, rel) {
  const { rows } = await db.query(
    `SELECT
       EXISTS (SELECT 1 FROM obsidian_vault_notes WHERE path = $1) AS is_file,
       EXISTS (SELECT 1 FROM obsidian_vault_notes WHERE starts_with(path, $1 || '/'))
         OR EXISTS (SELECT 1 FROM obsidian_vault_folders WHERE path = $1 OR starts_with(path, $1 || '/'))
         AS is_folder`,
    [rel]
  );
  if (rows[0].is_file) return 'file';
  return rows[0].is_folder ? 'folder' : null;
}

export async function renameEntry({ from, to }) {
  const db = await getDb();
  const src = normalizeRelativePath(from);
  const dst = normalizeRelativePath(to);
  if (src === dst) throw makeError('INVALID_PATH', 'Source and destination paths are identical');
  if (dst.startsWith(`${src}/`)) throw makeError('INVALID_PATH', 'Cannot move a folder inside itself');

  const kind = await entryKind(db, src);
  if (!kind) throw makeError('NOTE_NOT_FOUND', `Not found: ${src}`);
  if (kind === 'file') assertNotePath(dst, 'Allowed extensions: .md, .markdown, .txt, .canvas');
  if (await entryKind(db, dst)) throw makeError('CONFLICT', `Destination already exists: ${dst}`);

  for (const table of ['obsidian_vault_notes', 'obsidian_vault_folders']) {
    await db.query(
      `UPDATE ${table} SET path = $2::text || substr(path, length($1::text) + 1)
       WHERE path = $1::text OR starts_with(path, $1::text || '/')`,
      [src, dst]
    );
  }
  graphCache = null;
  return { from: src, to: dst, isDirectory: kind === 'folder' };
}

/** Moves a note or folder into the trash table instead of permanently deleting it. */
export async function deleteEntry(rawPath) {
  const db = await getDb();
  const rel = normalizeRelativePath(rawPath);
  const kind = await entryKind(db, rel);
  if (!kind) throw makeError('NOTE_NOT_FOUND', `Not found: ${rel}`);
  await db.query(
    `WITH gone AS (
       DELETE FROM obsidian_vault_notes WHERE path = $1 OR starts_with(path, $1 || '/')
       RETURNING path, content
     )
     INSERT INTO obsidian_vault_trash (path, content) SELECT path, content FROM gone`,
    [rel]
  );
  await db.query(
    `DELETE FROM obsidian_vault_folders WHERE path = $1 OR starts_with(path, $1 || '/')`,
    [rel]
  );
  graphCache = null;
  return { deleted: rel, trashedTo: `.trash/${rel}`, isDirectory: kind === 'folder' };
}

export async function searchVault(rawQuery, { limit = 50 } = {}) {
  const query = String(rawQuery || '').trim();
  if (!query) return { query: '', results: [] };
  const maxResults = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const needle = query.toLowerCase();
  const db = await getDb();
  const { rows } = await db.query(
    `SELECT path, content FROM obsidian_vault_notes
     WHERE strpos(lower(path), $1) > 0 OR strpos(lower(content), $1) > 0
     ORDER BY path LIMIT $2`,
    [needle, maxResults]
  );
  const results = rows.map((r) => matchSearch(r.path, r.content, needle)).filter(Boolean);
  results.sort((a, b) => Number(b.nameMatch) - Number(a.nameMatch) || a.path.localeCompare(b.path));
  return { query, results };
}

/**
 * Decides what a push from the local folder should do. All arguments map path → version:
 * `local` is the folder, `remote` is the database, `pushed` is what the last push wrote.
 * Anything changed on the website since the last push is left alone unless `overwrite` is set.
 */
export function planVaultPush({ local, remote, pushed, overwrite = false }) {
  const plan = { write: [], same: [], keptWebsite: [], removedOnWebsite: [], goneLocally: [] };
  for (const [rel, version] of local) {
    const onSite = remote.get(rel);
    const last = pushed.get(rel);
    if (onSite === version) plan.same.push(rel);
    else if (overwrite) plan.write.push(rel);
    else if (onSite === undefined) (last ? plan.removedOnWebsite : plan.write).push(rel);
    else if (onSite === last) plan.write.push(rel);
    else plan.keptWebsite.push(rel);
  }
  for (const [rel, version] of pushed) {
    if (!local.has(rel) && remote.get(rel) === version) plan.goneLocally.push(rel);
  }
  return plan;
}

/** Copies `files` ([{ path, content }]) into the database in one transaction. */
export async function pushVaultFiles(files, { overwrite = false, removeDeleted = false, dryRun = false } = {}) {
  for (const file of files) {
    assertNotePath(file.path, `Unsupported file: ${file.path}`);
    assertContent(file.content);
  }
  const pool = await getDb();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const toMap = (rows) => new Map(rows.map((r) => [r.path, r.version]));
    const remote = toMap((await client.query('SELECT path, version FROM obsidian_vault_notes')).rows);
    const pushed = toMap((await client.query('SELECT path, version FROM obsidian_vault_pushed')).rows);
    const byPath = new Map(files.map((f) => [f.path, { ...f, version: computeVersion(f.content) }]));
    const local = new Map([...byPath.values()].map((f) => [f.path, f.version]));
    const plan = planVaultPush({ local, remote, pushed, overwrite });
    if (dryRun) {
      await client.query('ROLLBACK');
      return plan;
    }

    const toTrash = [
      ...(overwrite ? plan.write.filter((p) => remote.has(p)) : []),
      ...(removeDeleted ? plan.goneLocally : []),
    ];
    if (toTrash.length) {
      await client.query(
        `INSERT INTO obsidian_vault_trash (path, content)
         SELECT path, content FROM obsidian_vault_notes WHERE path = ANY($1::text[])`,
        [toTrash]
      );
    }
    if (plan.write.length) {
      const rows = plan.write.map((p) => byPath.get(p));
      await client.query(
        `INSERT INTO obsidian_vault_notes (path, content, version, size)
         SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::int[])
         ON CONFLICT (path) DO UPDATE SET content = EXCLUDED.content, version = EXCLUDED.version,
           size = EXCLUDED.size, updated_at = NOW()`,
        [rows.map((r) => r.path), rows.map((r) => r.content), rows.map((r) => r.version), rows.map((r) => byteSize(r.content))]
      );
    }
    const settled = [...plan.write, ...plan.same];
    if (settled.length) {
      await client.query(
        `INSERT INTO obsidian_vault_pushed (path, version)
         SELECT * FROM unnest($1::text[], $2::text[])
         ON CONFLICT (path) DO UPDATE SET version = EXCLUDED.version`,
        [settled, settled.map((p) => local.get(p))]
      );
    }
    if (removeDeleted && plan.goneLocally.length) {
      for (const table of ['obsidian_vault_notes', 'obsidian_vault_pushed']) {
        await client.query(`DELETE FROM ${table} WHERE path = ANY($1::text[])`, [plan.goneLocally]);
      }
    }
    await client.query('COMMIT');
    graphCache = null;
    return plan;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

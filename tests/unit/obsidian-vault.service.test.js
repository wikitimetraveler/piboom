/**
 * Development work by David Lane
 */
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { config } from '../../config/index.js';
import {
  DEFAULT_CANVAS_CONTENT,
  createFolder,
  createNote,
  deleteEntry,
  extractTags,
  extractWikilinks,
  getVaultGraph,
  getVaultStatus,
  getVaultTree,
  normalizeRelativePath,
  noteExcerpt,
  parseCanvas,
  parseFrontmatter,
  readNote,
  renameEntry,
  searchVault,
  setVaultDirForTests,
  updateNote,
} from '../../services/obsidian-vault.service.js';

describe('obsidian-vault.service', () => {
  let vaultDir;
  let outsideDir;

  beforeEach(async () => {
    vaultDir = await fs.mkdtemp(path.join(os.tmpdir(), 'piboom-vault-'));
    outsideDir = await fs.mkdtemp(path.join(os.tmpdir(), 'piboom-outside-'));
    setVaultDirForTests(vaultDir);
  });

  afterEach(async () => {
    setVaultDirForTests(null);
    await fs.rm(vaultDir, { recursive: true, force: true });
    await fs.rm(outsideDir, { recursive: true, force: true });
  });

  describe('whole-vault graph', () => {
    test('lists every note and resolves links by path, then by name', async () => {
      await createNote({
        path: 'Music/Band.md',
        content: '---\ntags:\n  - rock\n---\n# Band\n\nPlayed [[Fillmore|the Fillmore]] and [[music/album]]. [[Fillmore#Shows]] [[Nowhere]] [[Band]]\n',
      });
      await createNote({ path: 'Music/Album.md', content: '# Album\n' });
      await createNote({ path: 'Places/Fillmore.md', content: 'Hall\n' });
      await createNote({
        path: 'Board.canvas',
        content: JSON.stringify({ nodes: [{ id: 'a', type: 'file', file: 'Music/Band.md' }], edges: [] }),
      });

      const { nodes, links } = await getVaultGraph();
      const pairs = links.map(([a, b]) => `${nodes[a].path} > ${nodes[b].path}`).sort();

      expect(nodes).toHaveLength(4);
      // Repeated, missing, and self links are left out.
      expect(pairs).toEqual([
        'Board.canvas > Music/Band.md',
        'Music/Band.md > Music/Album.md',
        'Music/Band.md > Places/Fillmore.md',
      ]);
      const band = nodes.find((n) => n.path === 'Music/Band.md');
      expect(band).toMatchObject({ name: 'Band', noteKind: 'markdown', tags: ['rock'] });
      expect(band.excerpt).toMatch(/^Played the Fillmore and music\/album\./);
    });

    test('a broken canvas file does not break the graph', async () => {
      await createNote({ path: 'Bad.canvas', content: '{nope' });
      await expect(getVaultGraph()).resolves.toMatchObject({ links: [], nodes: [{ path: 'Bad.canvas' }] });
    });

    test('excerpt skips headings and callouts, keeps inline code, and is cut to length', () => {
      expect(noteExcerpt('# Title\n> [!info] Synced\n> Source: `a.md`\n\n- **Bold** [site](https://x.y) `code`\n')).toBe('Bold site code');
      expect(noteExcerpt('word '.repeat(100), 20)).toHaveLength(20);
    });
  });

  describe('path safety', () => {
    test('rejects traversal, absolute paths, drive prefixes, dotfiles, and null bytes', () => {
      expect(() => normalizeRelativePath('../secret.md')).toThrow(/traversal/i);
      expect(() => normalizeRelativePath('notes/../../secret.md')).toThrow(/traversal/i);
      expect(() => normalizeRelativePath('/etc/passwd')).toThrow(/Absolute/i);
      expect(() => normalizeRelativePath('C:/Windows/win.ini')).toThrow(/Absolute/i);
      expect(() => normalizeRelativePath('.obsidian/app.json')).toThrow(/Hidden/i);
      expect(() => normalizeRelativePath('notes/.trash/old.md')).toThrow(/Hidden/i);
      expect(() => normalizeRelativePath('note\0.md')).toThrow(/invalid/i);
      expect(normalizeRelativePath('folder\\note.md')).toBe('folder/note.md');
    });

    test('blocks symlinks escaping the vault root during read and tree listing', async () => {
      const secretFile = path.join(outsideDir, 'secret.md');
      await fs.writeFile(secretFile, 'top secret', 'utf8');
      const linkPath = path.join(vaultDir, 'escape.md');
      let symlinkCreated = false;
      try {
        await fs.symlink(secretFile, linkPath);
        symlinkCreated = true;
      } catch {
        // Windows without symlink privilege — skip symlink creation gracefully
      }
      if (!symlinkCreated) return;

      const tree = await getVaultTree();
      expect(tree.nodes.some((n) => n.name === 'escape.md')).toBe(false);
      await expect(readNote('escape.md')).rejects.toMatchObject({ code: 'FORBIDDEN_PATH' });
    });
  });

  describe('pure markdown & canvas parsers', () => {
    test('parseFrontmatter reads scalars, arrays, booleans, and numbers', () => {
      const raw = `---\ntitle: Field Notes\ntags:\n  - geology\n  - sierra\npublished: true\nrating: 4.5\naliases: [FN, Notes]\n---\n\nBody text`;
      const parsed = parseFrontmatter(raw);
      expect(parsed.data).toEqual({
        title: 'Field Notes',
        tags: ['geology', 'sierra'],
        published: true,
        rating: 4.5,
        aliases: ['FN', 'Notes'],
      });
      expect(parsed.body.trim()).toBe('Body text');
    });

    test('extractTags and extractWikilinks ignore fenced code blocks and inline code', () => {
      const md = [
        '---',
        'tags: [front]',
        '---',
        'See [[Alpha|First]] and [[Folder/Beta#Section]] plus #body/tag.',
        '```md',
        'Ignore [[FakeLink]] and #faketag',
        '```',
        'Also ignore `[[InlineFake]]` and `#inlinefake` and ![[image.png]].',
      ].join('\n');

      expect(extractTags(md, { tags: ['front'] })).toEqual(['body/tag', 'front']);
      expect(extractWikilinks(md)).toEqual([
        { target: 'Alpha', heading: null, alias: 'First' },
        { target: 'Folder/Beta', heading: 'Section', alias: null },
      ]);
    });

    test('parseCanvas handles valid JSON Canvas and reports invalid JSON', () => {
      const valid = parseCanvas(JSON.stringify({ nodes: [{ id: '1', type: 'text', text: 'Hi', x: 0, y: 0, width: 100, height: 60 }], edges: [] }));
      expect(valid.valid).toBe(true);
      expect(valid.nodes).toHaveLength(1);

      const broken = parseCanvas('{not json');
      expect(broken.valid).toBe(false);
      expect(broken.error).toBeTruthy();
    });
  });

  describe('vault status, tree, CRUD, links, search, and trash', () => {
    test('reports unconfigured or missing vault cleanly', async () => {
      setVaultDirForTests(null);
      const prev = process.env.OBSIDIAN_VAULT_DIR;
      // config read .env at import, so a developer's own vault folder has to be cleared there too.
      const prevConfig = config.obsidianVaultDir;
      delete process.env.OBSIDIAN_VAULT_DIR;
      config.obsidianVaultDir = '';
      try {
        const uncfg = await getVaultStatus();
        expect(uncfg.configured).toBe(false);
      } finally {
        if (prev !== undefined) process.env.OBSIDIAN_VAULT_DIR = prev;
        config.obsidianVaultDir = prevConfig;
      }

      setVaultDirForTests(path.join(outsideDir, 'does-not-exist'));
      const missing = await getVaultStatus();
      expect(missing.configured).toBe(false);
    });

    test('creates, reads, links, updates with optimistic locking, searches, renames, and trashes', async () => {
      await fs.mkdir(path.join(vaultDir, '.obsidian'), { recursive: true });
      await fs.writeFile(path.join(vaultDir, '.obsidian', 'workspace.json'), '{}', 'utf8');

      const index = await createNote({
        path: 'Index.md',
        content: '---\ntags: [hub]\n---\n\n# Home\n\nLink to [[Projects/Plan|The Plan]] #overview\n',
      });
      const plan = await createNote({
        path: 'Projects/Plan.md',
        content: '# Plan\n\nBuild the Obsidian viewer.\n',
      });
      const canvas = await createNote({ path: 'Board.canvas' });

      expect(canvas.noteKind).toBe('canvas');
      expect(canvas.content).toBe(DEFAULT_CANVAS_CONTENT);
      expect(canvas.canvas.valid).toBe(true);

      const status = await getVaultStatus();
      expect(status.configured).toBe(true);
      expect(status.writable).toBe(true);
      expect(status.markdownCount).toBe(2);
      expect(status.canvasCount).toBe(1);

      const tree = await getVaultTree();
      expect(tree.nodes.map((n) => n.name)).toEqual(['Projects', 'Board.canvas', 'Index.md']);

      // Re-read Index after Plan exists so outgoing link resolves to Projects/Plan.md
      const indexRead = await readNote('Index.md');
      expect(indexRead.outgoingLinks[0].resolvedPath).toBe('Projects/Plan.md');
      expect(index.outgoingLinks[0].target).toBe('Projects/Plan');

      // Backlink on Plan points back to Index.md
      const planRead = await readNote('Projects/Plan.md');
      expect(planRead.backlinks).toHaveLength(1);
      expect(planRead.backlinks[0].path).toBe('Index.md');

      // Reject duplicate create
      await expect(createNote({ path: 'Index.md', content: 'dup' })).rejects.toMatchObject({ code: 'CONFLICT' });

      // Update succeeds with matching version, fails on stale version
      const updated = await updateNote({
        path: 'Projects/Plan.md',
        content: '# Plan\n\nUpdated plan with CodeMirror.\n',
        expectedVersion: plan.version,
      });
      expect(updated.version).not.toBe(plan.version);

      await expect(
        updateNote({
          path: 'Projects/Plan.md',
          content: 'stale write',
          expectedVersion: plan.version,
        })
      ).rejects.toMatchObject({ code: 'CONFLICT', currentVersion: updated.version });

      // Search matches both filename and body
      const searchRes = await searchVault('codemirror');
      expect(searchRes.results).toHaveLength(1);
      expect(searchRes.results[0].path).toBe('Projects/Plan.md');
      expect(searchRes.results[0].matches[0].line).toBe(3);

      // Folder create + rename
      await createFolder('Archive');
      const renamed = await renameEntry({ from: 'Projects/Plan.md', to: 'Archive/Plan-Old.md' });
      expect(renamed.to).toBe('Archive/Plan-Old.md');
      await expect(renameEntry({ from: 'Archive', to: 'Archive/Sub' })).rejects.toMatchObject({ code: 'INVALID_PATH' });

      // Soft delete moves to .trash/ instead of permanent unlink
      const trashed = await deleteEntry('Archive/Plan-Old.md');
      expect(trashed.trashedTo).toMatch(/^\.trash\/Archive\/Plan-Old\.md$/);
      const trashedContent = await fs.readFile(path.join(vaultDir, trashed.trashedTo), 'utf8');
      expect(trashedContent).toContain('CodeMirror');
    });
  });
});

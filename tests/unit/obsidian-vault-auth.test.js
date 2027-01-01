/**
 * The Obsidian vault opens without a login; finance and EAD pages keep theirs.
 * Development work by David Lane
 */
import { readFileSync } from 'node:fs';
import express from 'express';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import { pagePathNeedsSession } from '../../lib/finance-session.js';
import { setVaultDirForTests } from '../../services/obsidian-vault.service.js';
import obsidianVaultRoutes from '../../routes/obsidian-vault.routes.js';

describe('obsidian-vault open access', () => {
  test('vault pages need no session, finance and EAD pages still do', () => {
    expect(pagePathNeedsSession('/vault')).toBe(false);
    expect(pagePathNeedsSession('/vault/')).toBe(false);
    expect(pagePathNeedsSession('/vault/index.html')).toBe(false);
    expect(pagePathNeedsSession('/ead/')).toBe(true);
    expect(pagePathNeedsSession('/finance/unit-tests.html')).toBe(true);
  });

  test.each(['apps/vault/index.html', 'public/vault/index.html'])(
    '%s loads no login scripts',
    (file) => {
      const html = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
      expect(html).not.toContain('finance-auth-guard.js');
      expect(html).not.toContain('finance-write-auth.js');
    }
  );

  test('API answers without a cookie or token', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'vault-open-'));
    setVaultDirForTests(dir);
    const app = express();
    app.use(express.json());
    app.use('/api/obsidian', obsidianVaultRoutes);
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const base = `http://127.0.0.1:${server.address().port}/api/obsidian`;
    try {
      const created = await fetch(`${base}/note`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: 'Open.md', content: '# Open\n' }),
      });
      expect(created.ok).toBe(true);
      const read = await fetch(`${base}/note?path=Open.md`);
      expect(read.status).toBe(200);
      expect((await read.json()).note.content).toBe('# Open\n');
    } finally {
      await new Promise((resolve) => server.close(resolve));
      setVaultDirForTests(null);
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
});

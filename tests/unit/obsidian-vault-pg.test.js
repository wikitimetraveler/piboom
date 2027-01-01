/**
 * Postgres-backed vault: push rules, folder tree, and who may edit on a hosted server.
 * Development work by David Lane
 */
import { jest } from '@jest/globals';
import { buildTree, planVaultPush } from '../../services/obsidian-vault-pg.service.js';
import { canEditVault, requireVaultEdit, vaultUsesPostgres } from '../../lib/obsidian-vault-access.js';
import {
  FINANCE_SESSION_COOKIE,
  FINANCE_WRITE_COOKIE,
  createFinanceWriteToken,
} from '../../lib/finance-session.js';

const versions = (obj) => new Map(Object.entries(obj));

describe('planVaultPush', () => {
  const local = versions({ same: 'a', changed: 'b2', fresh: 'c', siteEdit: 'd', both: 'e2', siteGone: 'f' });
  const remote = versions({ same: 'a', changed: 'b', siteEdit: 'd-site', both: 'e-site', localGone: 'g' });
  const pushed = versions({ same: 'a', changed: 'b', siteEdit: 'd', both: 'e', siteGone: 'f', localGone: 'g' });

  test('copies local changes and leaves website edits and removals alone', () => {
    expect(planVaultPush({ local, remote, pushed })).toEqual({
      write: ['changed', 'fresh'],
      same: ['same'],
      keptWebsite: ['siteEdit', 'both'],
      removedOnWebsite: ['siteGone'],
      goneLocally: ['localGone'],
    });
  });

  test('overwrite replaces website edits', () => {
    const plan = planVaultPush({ local, remote, pushed, overwrite: true });
    expect(plan.write).toEqual(['changed', 'fresh', 'siteEdit', 'both', 'siteGone']);
    expect(plan.keptWebsite).toEqual([]);
  });

  test('a note edited on the website is never listed as safe to trash', () => {
    const plan = planVaultPush({
      local: versions({}),
      remote: versions({ note: 'edited' }),
      pushed: versions({ note: 'original' }),
    });
    expect(plan.goneLocally).toEqual([]);
  });
});

test('buildTree nests folders, keeps empty ones, and lists folders before files', () => {
  const at = '2027-01-01T00:00:00Z';
  const tree = buildTree(
    [
      { path: 'Home.md', size: 3, updated_at: at },
      { path: 'Music/Albums/A.md', size: 1, updated_at: at },
      { path: 'Music/Index.md', size: 2, updated_at: at },
    ],
    ['Empty']
  );
  expect(tree.map((n) => n.path)).toEqual(['Empty', 'Music', 'Home.md']);
  expect(tree[1].children.map((n) => n.path)).toEqual(['Music/Albums', 'Music/Index.md']);
  expect(tree[2]).toMatchObject({ kind: 'file', ext: '.md', noteKind: 'markdown', size: 3, mtimeMs: Date.parse(at) });
  expect(JSON.stringify(tree)).not.toContain('byName');
});

describe('editing on a hosted server', () => {
  const prev = process.env.RENDER;
  beforeEach(() => {
    process.env.RENDER = 'true';
  });
  afterEach(() => {
    if (prev === undefined) delete process.env.RENDER;
    else process.env.RENDER = prev;
  });

  const withCookie = (cookie) => ({ headers: cookie ? { cookie } : {} });

  test('needs the signed cookie; the page cookie anyone can set is not enough', () => {
    expect(canEditVault(withCookie())).toBe(false);
    expect(canEditVault(withCookie(`${FINANCE_SESSION_COOKIE}=1`))).toBe(false);
    expect(
      canEditVault(withCookie(`${FINANCE_WRITE_COOKIE}=${encodeURIComponent(createFinanceWriteToken())}`))
    ).toBe(true);
  });

  test('requireVaultEdit answers 401 without calling the handler', () => {
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    requireVaultEdit(withCookie(), res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('without a database the folder store reports the setup problem', () => {
    expect(vaultUsesPostgres()).toBe(false);
  });
});

/**
 * Development work by David Lane
 */
import { jest } from '@jest/globals';
import { requireVaultAccess } from '../../lib/obsidian-vault-auth.js';
import {
  FINANCE_SESSION_COOKIE,
  FINANCE_WRITE_COOKIE,
  createFinanceWriteToken,
  vaultPathNeedsSession,
} from '../../lib/finance-session.js';

function makeRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

describe('obsidian-vault auth', () => {
  const prevToken = process.env.OBSIDIAN_VAULT_TOKEN;

  afterEach(() => {
    if (prevToken === undefined) delete process.env.OBSIDIAN_VAULT_TOKEN;
    else process.env.OBSIDIAN_VAULT_TOKEN = prevToken;
  });

  test('vaultPathNeedsSession gates /vault HTML routes only', () => {
    expect(vaultPathNeedsSession('/vault')).toBe(true);
    expect(vaultPathNeedsSession('/vault/')).toBe(true);
    expect(vaultPathNeedsSession('/vault/index.html')).toBe(true);
    expect(vaultPathNeedsSession('/vault/assets/index.js')).toBe(false);
    expect(vaultPathNeedsSession('/cameras/')).toBe(false);
  });

  test('rejects unauthenticated requests and forged page-only cookies', () => {
    delete process.env.OBSIDIAN_VAULT_TOKEN;
    const req = { headers: { cookie: `${FINANCE_SESSION_COOKIE}=1` } };
    const res = makeRes();
    const next = jest.fn();

    requireVaultAccess(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('allows signed dc_finance_write session cookie', () => {
    const token = createFinanceWriteToken();
    const req = { headers: { cookie: `${FINANCE_WRITE_COOKIE}=${encodeURIComponent(token)}` } };
    const res = makeRes();
    const next = jest.fn();

    requireVaultAccess(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test('allows valid OBSIDIAN_VAULT_TOKEN bearer or header and rejects wrong token', () => {
    process.env.OBSIDIAN_VAULT_TOKEN = 'secret-vault-token';
    const nextOk = jest.fn();
    requireVaultAccess({ headers: { authorization: 'Bearer secret-vault-token' } }, makeRes(), nextOk);
    expect(nextOk).toHaveBeenCalledTimes(1);

    const nextHeader = jest.fn();
    requireVaultAccess({ headers: { 'x-obsidian-vault-token': 'secret-vault-token' } }, makeRes(), nextHeader);
    expect(nextHeader).toHaveBeenCalledTimes(1);

    const resBad = makeRes();
    const nextBad = jest.fn();
    requireVaultAccess({ headers: { authorization: 'Bearer wrong-token' } }, resBad, nextBad);
    expect(nextBad).not.toHaveBeenCalled();
    expect(resBad.status).toHaveBeenCalledWith(401);
  });
});

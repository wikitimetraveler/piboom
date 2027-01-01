/**
 * Picks where the Obsidian vault lives and who may change it.
 * A local OBSIDIAN_VAULT_DIR folder is used when there is one; otherwise notes come from Postgres.
 * Everyone may read. On a hosted server, changing notes needs the signed write cookie.
 * Development work by David Lane
 */
import { existsSync } from 'node:fs';
import * as folderVault from '../services/obsidian-vault.service.js';
import * as pgVault from '../services/obsidian-vault-pg.service.js';
import { getPool } from '../services/database.service.js';
import { hasFinanceWriteSession } from './finance-session.js';

const isHosted = () => Boolean(process.env.RENDER) || process.env.NODE_ENV === 'production';

export function vaultUsesPostgres() {
  const dir = folderVault.getVaultDir();
  // A hosted server can carry a folder setting copied from a PC; fall back to the database there.
  if (dir && (!isHosted() || existsSync(dir))) return false;
  return Boolean(getPool());
}

export function vaultStore() {
  return vaultUsesPostgres() ? pgVault : folderVault;
}

export function canEditVault(req) {
  return (!isHosted() && !vaultUsesPostgres()) || hasFinanceWriteSession(req);
}

export function requireVaultEdit(req, res, next) {
  if (canEditVault(req)) return next();
  return res.status(401).json({
    success: false,
    error: 'Sign in to change notes.',
    code: 'AUTH_REQUIRED',
  });
}

/**
 * Obsidian Vault access middleware.
 * Reuses the signed HttpOnly dc_finance_write session cookie, with an optional
 * OBSIDIAN_VAULT_TOKEN Bearer / x-obsidian-vault-token override for scripts.
 * Development work by David Lane
 */
import crypto from 'node:crypto';
import { hasFinanceWriteSession } from './finance-session.js';

function getBearerToken(req) {
  const auth = String(req.headers.authorization || '').trim();
  if (!auth.toLowerCase().startsWith('bearer ')) return '';
  return auth.slice(7).trim();
}

function tokensEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (!bufA.length || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function requireVaultAccess(req, res, next) {
  if (hasFinanceWriteSession(req)) {
    return next();
  }
  const configuredToken = String(process.env.OBSIDIAN_VAULT_TOKEN || '').trim();
  const providedToken = String(
    req.headers['x-obsidian-vault-token'] || getBearerToken(req) || ''
  ).trim();
  if (configuredToken && providedToken && tokensEqual(providedToken, configuredToken)) {
    return next();
  }
  return res.status(401).json({
    success: false,
    error: 'Sign in required to view or edit the Obsidian vault.',
    code: 'AUTH_REQUIRED',
  });
}

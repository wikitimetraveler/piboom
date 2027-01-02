/**
 * Development work by David Lane
 */
import { verifyAppUserPassword } from '../services/app-user-auth.service.js';
import {
  financeSessionClearCookieHeader,
  financeSessionSetCookieHeader,
  financeWriteClearCookieHeader,
  financeWriteSetCookieHeader,
  getFinanceWriteUser,
  hasFinanceWriteSession,
} from '../lib/finance-session.js';

export async function postVerifyUserPassword(req, res) {
  try {
    const userId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!userId) {
      return res.status(400).json({ valid: false, error: 'userId required' });
    }

    const { valid, reason } = await verifyAppUserPassword(userId, password);
    if (reason === 'unavailable') {
      return res.status(503).json({ valid: false, error: 'Database unavailable' });
    }
    if (valid) {
      res.setHeader('Set-Cookie', [financeSessionSetCookieHeader(), financeWriteSetCookieHeader(req, userId)]);
    }
    return res.json({ valid });
  } catch (e) {
    console.error('verify-user-password:', e.message);
    return res.status(500).json({ valid: false, error: 'Server error' });
  }
}

/** Whether this browser may change data. The write cookie is HttpOnly, so pages have to ask. */
export function getSession(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  return res.json({ canWrite: hasFinanceWriteSession(req), userId: getFinanceWriteUser(req) });
}

export function postLogout(req, res) {
  res.setHeader('Set-Cookie', [financeSessionClearCookieHeader(), financeWriteClearCookieHeader()]);
  return res.json({ ok: true });
}

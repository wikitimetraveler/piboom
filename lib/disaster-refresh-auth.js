import crypto from 'node:crypto';
import { hasFinanceWriteSession } from './finance-session.js';

const LOCALHOST_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

function tokensMatch(provided, configured) {
  if (!provided || !configured) return false;
  const a = Buffer.from(String(provided), 'utf8');
  const b = Buffer.from(String(configured), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function getBearerToken(req) {
  const auth = String(req.headers.authorization || '').trim();
  if (!auth.toLowerCase().startsWith('bearer ')) return '';
  return auth.slice(7).trim();
}

export function getDisasterRefreshRequestIp(req) {
  const forwardedFor = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return (forwardedFor || req.ip || '').replace(/^::ffff:/, '');
}

export function isLocalDisasterRefreshRequest(req) {
  return LOCALHOST_IPS.has(getDisasterRefreshRequestIp(req));
}

/**
 * Gate POST /api/disasters/refresh and /refresh-cameras.
 * Allows signed finance write session (dc_finance_write), valid DISASTER_REFRESH_TOKEN,
 * or localhost when no token is configured.
 */
export function requireDisasterRefreshAccess(req, res, next) {
  const configuredToken = String(process.env.DISASTER_REFRESH_TOKEN || '').trim();
  const providedToken = String(req.headers['x-disaster-refresh-token'] || getBearerToken(req) || '').trim();
  const role = String(req.headers['x-user-role'] || '').toLowerCase().trim();

  if (role && role !== 'admin' && role !== 'ops') {
    return res.status(403).json({ success: false, error: 'Insufficient role for disaster refresh' });
  }

  if (hasFinanceWriteSession(req)) {
    return next();
  }

  if (configuredToken) {
    if (!tokensMatch(providedToken, configuredToken)) {
      return res.status(401).json({ success: false, error: 'Unauthorized refresh token' });
    }
    return next();
  }

  if (!isLocalDisasterRefreshRequest(req)) {
    return res.status(403).json({
      success: false,
      error: 'Refresh endpoints require localhost access or DISASTER_REFRESH_TOKEN',
    });
  }

  return next();
}

/**
 * Gate mutating endpoints on Governor Declarations and Policy Desk.
 * Allows either the signed write session issued at sign-in (dc_finance_write)
 * or a valid DISASTER_REFRESH_TOKEN (Bearer / x-disaster-refresh-token).
 * The dc_finance_session page cookie is not enough: its value is fixed and forgeable.
 */
export function requireDisasterWriteAccess(req, res, next) {
  if (hasFinanceWriteSession(req)) {
    return next();
  }
  const configuredToken = String(process.env.DISASTER_REFRESH_TOKEN || '').trim();
  const providedToken = String(req.headers['x-disaster-refresh-token'] || getBearerToken(req) || '').trim();
  if (configuredToken && tokensMatch(providedToken, configuredToken)) {
    return next();
  }
  return res.status(401).json({
    success: false,
    error: 'Sign in required to modify disaster declarations or policy holds.',
    code: 'AUTH_REQUIRED',
  });
}

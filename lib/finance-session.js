/**
 * Development work by David Lane
 */
import crypto from 'node:crypto';

/** Finance HTML gate cookie (pairs with requireFinanceSession in server.js). */
export const FINANCE_SESSION_COOKIE = 'dc_finance_session';
export const FINANCE_SESSION_VALUE = '1';
export const FINANCE_SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30;

/**
 * Static assets under /finance/ that may load without a session cookie.
 * Public hazard pages (disasters-unified) fetch .geojson/.topojson for the hazard lens;
 * without these, Express redirects to HTML login and fetch().json() blows up.
 */
export const FINANCE_PUBLIC_FILE =
  /\.(js|mjs|css|png|jpg|jpeg|gif|svg|webp|ico|woff2?|ttf|eot|map|json|geojson|topojson|txt|xml|kml|mp4|webm|wasm)$/i;

/**
 * Finance HTML pages open without login (Open Lender Suite).
 * Public: disasters, graph calc comparison, loan flight sim, Encompass AI Expert,
 * and processor assignment (synthetic loans only — no user session, no hub APIs).
 * The GSE analyzer is public at /gse-analyzer.html, outside /finance/.
 * Keep client mirrors in sync: menu-config.js, finance-auth-guard.js,
 * tool-search-index.js, ice-landing-shell.js.
 */
export const FINANCE_PUBLIC_PAGES = new Set([
  '/finance/disasters-unified.html',
  '/finance/disasters-webcams.html',
  '/finance/disasters-hurricanes.html',
  '/finance/disasters-governor-declarations.html',
  '/finance/disasters-encompass-map.html',
  '/finance/calc-engine-webgpu.html',
  '/finance/loan-flight-sim.html',
  '/finance/encompass-assistant.html',
  '/finance/processor-assignment.html',
  '/finance/processor-assignment-mock.html',
  '/finance/processor-assignment-live.html',
]);

/** True when GET/HEAD of this path must present a finance session cookie. */
export function financePathNeedsSession(urlPath) {
  if (urlPath === '/finance' || urlPath === '/finance/') return true;
  if (!urlPath.startsWith('/finance/')) return false;
  if (FINANCE_PUBLIC_PAGES.has(urlPath)) return false;
  return !FINANCE_PUBLIC_FILE.test(urlPath);
}

/** Appraisal desk files PDFs into Encompass, so the HTML page uses the same password gate. */
export function eadPathNeedsSession(urlPath) {
  return urlPath === '/ead' || urlPath === '/ead/' || urlPath === '/ead/index.html';
}

export function pagePathNeedsSession(urlPath) {
  return financePathNeedsSession(urlPath) || eadPathNeedsSession(urlPath);
}

export function financeSessionSetCookieHeader() {
  return `${FINANCE_SESSION_COOKIE}=${FINANCE_SESSION_VALUE}; Path=/; Max-Age=${FINANCE_SESSION_MAX_AGE_SEC}; SameSite=Lax`;
}

export function financeSessionClearCookieHeader() {
  return `${FINANCE_SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function readCookieHeader(req, name) {
  const raw = req.headers.cookie;
  if (!raw) return null;
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i === -1) continue;
    const k = part.slice(0, i).trim();
    if (k !== name) continue;
    return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

export function hasFinanceSession(req) {
  return readCookieHeader(req, FINANCE_SESSION_COOKIE) === FINANCE_SESSION_VALUE;
}

/**
 * Signed write session. `dc_finance_session` is a fixed value that page scripts also set, so it
 * can only decide which pages to show. Changing data needs this HttpOnly cookie, which the server
 * issues after a password check and nobody else can produce.
 */
export const FINANCE_WRITE_COOKIE = 'dc_finance_write';

let cachedKey = null;

function writeSessionKey() {
  const source = process.env.FINANCE_SESSION_SECRET || process.env.DATABASE_URL || '';
  if (cachedKey?.source === source) return cachedKey.key;
  // No secret configured: a random key still works, but sign-ins end when the server restarts.
  const key = source
    ? crypto.scryptSync(source, 'finance-write-session', 32)
    : crypto.randomBytes(32);
  cachedKey = { source, key };
  return key;
}

function signWriteSession(payload) {
  return crypto.createHmac('sha256', writeSessionKey()).update(payload).digest('base64url');
}

export function createFinanceWriteToken(nowMs = Date.now()) {
  const payload = `v1.${Math.floor(nowMs / 1000) + FINANCE_SESSION_MAX_AGE_SEC}`;
  return `${payload}.${signWriteSession(payload)}`;
}

export function hasFinanceWriteSession(req, nowMs = Date.now()) {
  let token;
  try {
    token = readCookieHeader(req, FINANCE_WRITE_COOKIE);
  } catch {
    return false;
  }
  const match = /^(v1\.(\d+))\.([\w-]+)$/.exec(token || '');
  if (!match) return false;
  const expected = Buffer.from(signWriteSession(match[1]));
  const actual = Buffer.from(match[3]);
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return false;
  return Number(match[2]) > nowMs / 1000;
}

/** On a hosted server, live Encompass routes need the signed write session. Local servers stay open. */
export function requireHostedFinanceSignIn(req, res, next) {
  const hosted = Boolean(process.env.RENDER) || process.env.NODE_ENV === 'production';
  if (!hosted || hasFinanceWriteSession(req)) return next();
  return res.status(401).json({
    success: false,
    error: 'Sign in again to use live Encompass organizations.',
    code: 'AUTH_REQUIRED',
  });
}

export function financeWriteSetCookieHeader(req) {
  const proto = String(req?.headers?.['x-forwarded-proto'] || '').split(',')[0].trim();
  const secure = req?.secure || proto === 'https' ? '; Secure' : '';
  return `${FINANCE_WRITE_COOKIE}=${createFinanceWriteToken()}; Path=/; Max-Age=${FINANCE_SESSION_MAX_AGE_SEC}; HttpOnly; SameSite=Lax${secure}`;
}

export function financeWriteClearCookieHeader() {
  return `${FINANCE_WRITE_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`;
}

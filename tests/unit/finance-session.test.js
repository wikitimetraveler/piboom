/**
 * Development work by David Lane
 */
import {
  FINANCE_SESSION_COOKIE,
  FINANCE_SESSION_MAX_AGE_SEC,
  FINANCE_SESSION_VALUE,
  createFinanceWriteToken,
  eadPathNeedsSession,
  financePathNeedsSession,
  financeSessionClearCookieHeader,
  financeSessionSetCookieHeader,
  financeWriteSetCookieHeader,
  hasFinanceSession,
  hasFinanceWriteSession,
  pagePathNeedsSession,
  readCookieHeader,
} from '../../lib/finance-session.js';

describe('finance-session', () => {
  test('hasFinanceSession accepts valid cookie header', () => {
    expect(
      hasFinanceSession({
        headers: { cookie: `${FINANCE_SESSION_COOKIE}=${FINANCE_SESSION_VALUE}` },
      })
    ).toBe(true);
  });

  test('hasFinanceSession rejects missing or wrong cookie', () => {
    expect(hasFinanceSession({ headers: {} })).toBe(false);
    expect(
      hasFinanceSession({ headers: { cookie: `${FINANCE_SESSION_COOKIE}=0` } })
    ).toBe(false);
  });

  test('readCookieHeader parses encoded values', () => {
    expect(
      readCookieHeader({ headers: { cookie: 'foo=bar; dc_finance_session=1' } }, 'dc_finance_session')
    ).toBe('1');
  });

  describe('write session', () => {
    const withToken = (token) => ({ headers: { cookie: `dc_finance_write=${token}` } });

    test('accepts a token this server signed until it expires', () => {
      const now = Date.now();
      const req = withToken(createFinanceWriteToken(now));
      expect(hasFinanceWriteSession(req, now)).toBe(true);
      expect(hasFinanceWriteSession(req, now + (FINANCE_SESSION_MAX_AGE_SEC + 1) * 1000)).toBe(false);
    });

    test('rejects missing, guessed, altered and malformed tokens', () => {
      const [version, expiry, signature] = createFinanceWriteToken().split('.');
      expect(hasFinanceWriteSession({ headers: {} })).toBe(false);
      expect(hasFinanceWriteSession(withToken('1'))).toBe(false);
      expect(hasFinanceWriteSession(withToken(`${version}.${Number(expiry) + 60}.${signature}`))).toBe(false);
      expect(hasFinanceWriteSession(withToken(`${version}.${expiry}.${'A'.repeat(signature.length)}`))).toBe(false);
      expect(hasFinanceWriteSession(withToken('%E0%A4%A'))).toBe(false);
    });

    test('cookie is HttpOnly, and Secure behind https', () => {
      expect(financeWriteSetCookieHeader({ headers: {} })).toMatch(/HttpOnly; SameSite=Lax$/);
      expect(financeWriteSetCookieHeader({ headers: { 'x-forwarded-proto': 'https' } })).toMatch(/; Secure$/);
    });
  });

  test('cookie header builders include Path and SameSite', () => {
    expect(financeSessionSetCookieHeader()).toMatch(/dc_finance_session=1/);
    expect(financeSessionSetCookieHeader()).toMatch(/Max-Age=/);
    expect(financeSessionClearCookieHeader()).toMatch(/Max-Age=0/);
  });

  test('financePathNeedsSession allows Open Lender Suite pages and hazard geo assets', () => {
    expect(financePathNeedsSession('/finance/disasters-unified.html')).toBe(false);
    expect(financePathNeedsSession('/finance/disasters-webcams.html')).toBe(false);
    expect(financePathNeedsSession('/finance/disasters-encompass-map.html')).toBe(false);
    expect(financePathNeedsSession('/finance/encompass-assistant.html')).toBe(false);
    expect(financePathNeedsSession('/finance/loan-flight-sim.html')).toBe(false);
    expect(financePathNeedsSession('/finance/processor-assignment.html')).toBe(false);
    expect(financePathNeedsSession('/finance/processor-assignment-mock.html')).toBe(false);
    expect(financePathNeedsSession('/finance/processor-assignment-live.html')).toBe(false);
    expect(financePathNeedsSession('/finance/calc-engine-webgpu.html')).toBe(false);
    expect(financePathNeedsSession('/gse-analyzer.html')).toBe(false);
    expect(financePathNeedsSession('/finance/assets/geo/us-states.geojson')).toBe(false);
    expect(financePathNeedsSession('/finance/assets/geo/us-states.topojson')).toBe(false);
    expect(financePathNeedsSession('/finance/assets/geo/counties/CA.geojson')).toBe(false);
    expect(financePathNeedsSession('/finance/assets/video/unified-disasters-reel.mp4')).toBe(false);
    expect(financePathNeedsSession('/finance/js/disasters-unified/geo-data.js')).toBe(false);
  });

  test('ead HTML is password gated and static assets are not', () => {
    expect(eadPathNeedsSession('/ead')).toBe(true);
    expect(eadPathNeedsSession('/ead/')).toBe(true);
    expect(eadPathNeedsSession('/ead/index.html')).toBe(true);
    expect(eadPathNeedsSession('/ead/js/ead.js')).toBe(false);
    expect(pagePathNeedsSession('/ead/')).toBe(true);
    expect(pagePathNeedsSession('/finance/encompass-hub.html')).toBe(true);
    expect(pagePathNeedsSession('/finance/calc-engine-webgpu.html')).toBe(false);
  });

  test('financePathNeedsSession gates Worksheets hub, calculators, and Encompass HTML', () => {
    expect(financePathNeedsSession('/finance')).toBe(true);
    expect(financePathNeedsSession('/finance/')).toBe(true);
    expect(financePathNeedsSession('/finance/index.html')).toBe(true);
    expect(financePathNeedsSession('/finance/fha-streamline-calculator.html')).toBe(true);
    expect(financePathNeedsSession('/finance/dti-calculator.html')).toBe(true);
    expect(financePathNeedsSession('/finance/va-irrrl-calculator.html')).toBe(true);
    expect(financePathNeedsSession('/finance/encompass-hub.html')).toBe(true);
    expect(financePathNeedsSession('/finance/unit-tests.html')).toBe(true);
  });
});

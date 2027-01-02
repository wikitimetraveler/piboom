/**
 * Development work by David Lane
 */
import { jest } from '@jest/globals';

jest.unstable_mockModule('../../services/app-user-auth.service.js', () => ({
  verifyAppUserPassword: jest.fn(),
}));

const { verifyAppUserPassword } = await import('../../services/app-user-auth.service.js');
const { getSession, postLogout, postVerifyUserPassword } = await import(
  '../../controllers/app-user-auth.controller.js'
);

function mockRes() {
  const res = {
    statusCode: 200,
    body: null,
    headers: {},
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
    },
  };
  return res;
}

describe('app-user-auth.controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('postVerifyUserPassword sets the page and write cookies when valid', async () => {
    verifyAppUserPassword.mockResolvedValue({ valid: true });
    const req = { headers: {}, body: { userId: 'demo-analyst-4', password: 'x' } };
    const res = mockRes();
    await postVerifyUserPassword(req, res);
    expect(res.body).toEqual({ valid: true });
    const [page, write] = res.headers['Set-Cookie'];
    expect(page).toMatch(/dc_finance_session=1/);
    expect(write).toMatch(/^dc_finance_write=v2\..*HttpOnly/);

    const session = mockRes();
    getSession({ headers: { cookie: write.split(';')[0] } }, session);
    expect(session.body).toEqual({ canWrite: true, userId: 'demo-analyst-4' });
  });

  test('postVerifyUserPassword sets no cookies for a wrong password', async () => {
    verifyAppUserPassword.mockResolvedValue({ valid: false });
    const res = mockRes();
    await postVerifyUserPassword({ headers: {}, body: { userId: 'demo-analyst-4', password: 'x' } }, res);
    expect(res.headers['Set-Cookie']).toBeUndefined();
  });

  test('getSession does not trust the page cookie', () => {
    const res = mockRes();
    getSession({ headers: { cookie: 'dc_finance_session=1' } }, res);
    expect(res.body).toEqual({ canWrite: false, userId: null });
    expect(res.headers['Cache-Control']).toBe('no-store');
  });

  test('postVerifyUserPassword returns 503 when database unavailable', async () => {
    verifyAppUserPassword.mockResolvedValue({ valid: false, reason: 'unavailable' });
    const req = { body: { userId: 'demo-analyst-4', password: 'x' } };
    const res = mockRes();
    await postVerifyUserPassword(req, res);
    expect(res.statusCode).toBe(503);
    expect(res.headers['Set-Cookie']).toBeUndefined();
  });

  test('postLogout clears both cookies', async () => {
    const res = mockRes();
    postLogout({}, res);
    expect(res.body).toEqual({ ok: true });
    expect(res.headers['Set-Cookie']).toEqual([
      expect.stringMatching(/^dc_finance_session=;.*Max-Age=0/),
      expect.stringMatching(/^dc_finance_write=;.*Max-Age=0/),
    ]);
  });
});
